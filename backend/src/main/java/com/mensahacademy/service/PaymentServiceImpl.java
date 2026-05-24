package com.mensahacademy.service;

import com.mensahacademy.dto.CheckoutSessionResponse;
import com.mensahacademy.entity.*;
import com.mensahacademy.repository.CourseRepository;
import com.mensahacademy.repository.TransactionRepository;
import com.mensahacademy.repository.UserRepository;
import com.stripe.Stripe;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.exception.StripeException;
import com.stripe.model.Event;
import com.stripe.model.PaymentIntent;
import com.stripe.model.checkout.Session;
import com.stripe.net.Webhook;
import com.stripe.param.checkout.SessionCreateParams;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

/**
 * Implementation of PaymentService using Stripe Checkout Sessions.
 */
@Service
public class PaymentServiceImpl implements PaymentService {

    private static final Logger logger = LoggerFactory.getLogger(PaymentServiceImpl.class);

    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final EnrollmentService enrollmentService;

    @Value("${app.stripe.secret-key}")
    private String stripeSecretKey;

    @Value("${app.stripe.webhook-secret}")
    private String webhookSecret;

    @Value("${app.stripe.success-url}")
    private String successUrl;

    @Value("${app.stripe.cancel-url}")
    private String cancelUrl;

    public PaymentServiceImpl(CourseRepository courseRepository,
                              UserRepository userRepository,
                              TransactionRepository transactionRepository,
                              EnrollmentService enrollmentService) {
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
        this.enrollmentService = enrollmentService;
    }

    @PostConstruct
    public void init() {
        Stripe.apiKey = stripeSecretKey;
    }

    @Override
    public CheckoutSessionResponse createCheckoutSession(Long userId, Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found: " + courseId));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));

        // Check if already enrolled
        if (enrollmentService.isEnrolled(userId, courseId)) {
            throw new RuntimeException("User is already enrolled in this course");
        }

        try {
            // Convert price to cents (Stripe uses smallest currency unit)
            long priceInCents = course.getPrice().multiply(BigDecimal.valueOf(100)).longValue();

            SessionCreateParams params = SessionCreateParams.builder()
                    .setMode(SessionCreateParams.Mode.PAYMENT)
                    .setSuccessUrl(successUrl + "?session_id={CHECKOUT_SESSION_ID}")
                    .setCancelUrl(cancelUrl)
                    .setCustomerEmail(user.getEmail())
                    .addLineItem(
                            SessionCreateParams.LineItem.builder()
                                    .setQuantity(1L)
                                    .setPriceData(
                                            SessionCreateParams.LineItem.PriceData.builder()
                                                    .setCurrency("usd")
                                                    .setUnitAmount(priceInCents)
                                                    .setProductData(
                                                            SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                                                    .setName(course.getTitle())
                                                                    .setDescription(course.getDescription() != null
                                                                            ? course.getDescription()
                                                                            : "Course enrollment")
                                                                    .build()
                                                    )
                                                    .build()
                                    )
                                    .build()
                    )
                    .putMetadata("userId", userId.toString())
                    .putMetadata("courseId", courseId.toString())
                    .putMetadata("type", TransactionType.COURSE_ENROLLMENT.name())
                    .build();

            Session session = Session.create(params);
            return new CheckoutSessionResponse(session.getUrl());

        } catch (StripeException e) {
            logger.error("Failed to create Stripe checkout session", e);
            throw new com.mensahacademy.exception.ValidationException("Payment service error: " + e.getMessage());
        }
    }

    @Override
    @Transactional
    public void handleWebhook(String payload, String signature) {
        Event event;
        try {
            event = Webhook.constructEvent(payload, signature, webhookSecret);
        } catch (SignatureVerificationException e) {
            logger.error("Stripe webhook signature verification failed", e);
            throw new RuntimeException("Invalid webhook signature");
        }

        switch (event.getType()) {
            case "checkout.session.completed":
                handleCheckoutSessionCompleted(event);
                break;
            case "payment_intent.payment_failed":
                handlePaymentIntentFailed(event);
                break;
            default:
                logger.info("Unhandled Stripe event type: {}", event.getType());
        }
    }

    private void handleCheckoutSessionCompleted(Event event) {
        Session session = (Session) event.getDataObjectDeserializer()
                .getObject()
                .orElseThrow(() -> new RuntimeException("Failed to deserialize checkout session"));

        String userIdStr = session.getMetadata().get("userId");
        String courseIdStr = session.getMetadata().get("courseId");
        String type = session.getMetadata().get("type");

        if (userIdStr == null || courseIdStr == null) {
            logger.error("Missing metadata in checkout session: {}", session.getId());
            return;
        }

        Long userId = Long.parseLong(userIdStr);
        Long courseId = Long.parseLong(courseIdStr);
        String paymentIntentId = session.getPaymentIntent();

        // Create transaction record
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            logger.error("User not found for webhook processing: {}", userId);
            return;
        }

        Transaction transaction = new Transaction();
        transaction.setUser(user);
        transaction.setAmount(BigDecimal.valueOf(session.getAmountTotal()).divide(BigDecimal.valueOf(100)));
        transaction.setCurrency(session.getCurrency() != null ? session.getCurrency() : "usd");
        transaction.setStripePaymentIntentId(paymentIntentId);
        transaction.setStatus(TransactionStatus.SUCCEEDED);
        transaction.setCourseId(courseId);

        if (TransactionType.SOCCER_PROGRAM.name().equals(type)) {
            transaction.setType(TransactionType.SOCCER_PROGRAM);
            String soccerProgramIdStr = session.getMetadata().get("soccerProgramId");
            if (soccerProgramIdStr != null) {
                transaction.setSoccerProgramId(Long.parseLong(soccerProgramIdStr));
            }
        } else {
            transaction.setType(TransactionType.COURSE_ENROLLMENT);
        }

        transactionRepository.save(transaction);

        // Create enrollment for course enrollments
        if (TransactionType.COURSE_ENROLLMENT.name().equals(type) || type == null) {
            enrollmentService.createEnrollment(userId, courseId, paymentIntentId);
            logger.info("Enrollment created for user {} in course {}", userId, courseId);
        }
    }

    private void handlePaymentIntentFailed(Event event) {
        PaymentIntent paymentIntent = (PaymentIntent) event.getDataObjectDeserializer()
                .getObject()
                .orElseThrow(() -> new RuntimeException("Failed to deserialize payment intent"));

        String userIdStr = paymentIntent.getMetadata().get("userId");
        String courseIdStr = paymentIntent.getMetadata().get("courseId");

        if (userIdStr == null) {
            logger.error("Missing userId metadata in failed payment intent: {}", paymentIntent.getId());
            return;
        }

        Long userId = Long.parseLong(userIdStr);
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            logger.error("User not found for failed payment processing: {}", userId);
            return;
        }

        Transaction transaction = new Transaction();
        transaction.setUser(user);
        transaction.setAmount(BigDecimal.valueOf(paymentIntent.getAmount()).divide(BigDecimal.valueOf(100)));
        transaction.setCurrency(paymentIntent.getCurrency() != null ? paymentIntent.getCurrency() : "usd");
        transaction.setStripePaymentIntentId(paymentIntent.getId());
        transaction.setStatus(TransactionStatus.FAILED);
        transaction.setType(TransactionType.COURSE_ENROLLMENT);

        if (courseIdStr != null) {
            transaction.setCourseId(Long.parseLong(courseIdStr));
        }

        transactionRepository.save(transaction);
        logger.info("Failed payment recorded for user {}, payment intent: {}", userId, paymentIntent.getId());
    }
}
