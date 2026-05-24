package com.mensahacademy.service;

import com.mensahacademy.dto.CheckoutSessionResponse;
import com.mensahacademy.dto.ChildEnrollmentForm;
import com.mensahacademy.dto.SoccerEnrollmentRequest;
import com.mensahacademy.dto.SoccerProgramDto;
import com.mensahacademy.entity.*;
import com.mensahacademy.repository.SoccerEnrollmentRepository;
import com.mensahacademy.repository.SoccerProgramRepository;
import com.mensahacademy.repository.UserRepository;
import com.stripe.exception.StripeException;
import com.stripe.model.checkout.Session;
import com.stripe.param.checkout.SessionCreateParams;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Period;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Implementation of SoccerAcademyService.
 * Handles soccer program CRUD, age validation, and Stripe checkout for enrollment.
 */
@Service
public class SoccerAcademyServiceImpl implements SoccerAcademyService {

    private static final Logger logger = LoggerFactory.getLogger(SoccerAcademyServiceImpl.class);

    private final SoccerProgramRepository soccerProgramRepository;
    private final SoccerEnrollmentRepository soccerEnrollmentRepository;
    private final UserRepository userRepository;

    @Value("${app.stripe.success-url}")
    private String successUrl;

    @Value("${app.stripe.cancel-url}")
    private String cancelUrl;

    public SoccerAcademyServiceImpl(SoccerProgramRepository soccerProgramRepository,
                                     SoccerEnrollmentRepository soccerEnrollmentRepository,
                                     UserRepository userRepository) {
        this.soccerProgramRepository = soccerProgramRepository;
        this.soccerEnrollmentRepository = soccerEnrollmentRepository;
        this.userRepository = userRepository;
    }

    @Override
    public List<SoccerProgramDto> listPrograms() {
        return soccerProgramRepository.findAll().stream()
                .map(SoccerProgramDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    public SoccerProgramDto getProgram(Long programId) {
        SoccerProgram program = soccerProgramRepository.findById(programId)
                .orElseThrow(() -> new RuntimeException("Soccer program not found: " + programId));
        return SoccerProgramDto.fromEntity(program);
    }

    @Override
    @Transactional
    public SoccerProgramDto createProgram(SoccerProgramDto request) {
        SoccerProgram program = new SoccerProgram();
        program.setProgramName(request.getProgramName());
        program.setDescription(request.getDescription());
        program.setSchedule(request.getSchedule());
        program.setMinAge(request.getMinAge());
        program.setMaxAge(request.getMaxAge());
        program.setPrice(request.getPrice());
        program.setAccommodationDetails(request.getAccommodationDetails());
        program.setMealPlanDetails(request.getMealPlanDetails());
        program.setResidential(request.isResidential());

        SoccerProgram saved = soccerProgramRepository.save(program);
        logger.info("Created soccer program: {} (id={})", saved.getProgramName(), saved.getId());
        return SoccerProgramDto.fromEntity(saved);
    }

    @Override
    @Transactional
    public SoccerProgramDto updateProgram(Long programId, SoccerProgramDto request) {
        SoccerProgram program = soccerProgramRepository.findById(programId)
                .orElseThrow(() -> new RuntimeException("Soccer program not found: " + programId));

        if (request.getProgramName() != null) {
            program.setProgramName(request.getProgramName());
        }
        if (request.getDescription() != null) {
            program.setDescription(request.getDescription());
        }
        if (request.getSchedule() != null) {
            program.setSchedule(request.getSchedule());
        }
        if (request.getMinAge() != null) {
            program.setMinAge(request.getMinAge());
        }
        if (request.getMaxAge() != null) {
            program.setMaxAge(request.getMaxAge());
        }
        if (request.getPrice() != null) {
            program.setPrice(request.getPrice());
        }
        if (request.getAccommodationDetails() != null) {
            program.setAccommodationDetails(request.getAccommodationDetails());
        }
        if (request.getMealPlanDetails() != null) {
            program.setMealPlanDetails(request.getMealPlanDetails());
        }
        program.setResidential(request.isResidential());

        SoccerProgram saved = soccerProgramRepository.save(program);
        logger.info("Updated soccer program: {} (id={})", saved.getProgramName(), saved.getId());
        return SoccerProgramDto.fromEntity(saved);
    }

    @Override
    @Transactional
    public void deleteProgram(Long programId) {
        SoccerProgram program = soccerProgramRepository.findById(programId)
                .orElseThrow(() -> new RuntimeException("Soccer program not found: " + programId));
        soccerProgramRepository.delete(program);
        logger.info("Deleted soccer program: {} (id={})", program.getProgramName(), programId);
    }

    @Override
    public boolean validateChildAge(LocalDate childDob, SoccerProgram program) {
        if (childDob == null || program.getMinAge() == null || program.getMaxAge() == null) {
            return false;
        }
        int childAge = Period.between(childDob, LocalDate.now()).getYears();
        return childAge >= program.getMinAge() && childAge <= program.getMaxAge();
    }

    @Override
    @Transactional
    public CheckoutSessionResponse createSoccerEnrollment(SoccerEnrollmentRequest request, Long parentId) {
        SoccerProgram program = soccerProgramRepository.findById(request.getProgramId())
                .orElseThrow(() -> new RuntimeException("Soccer program not found: " + request.getProgramId()));

        User parent = userRepository.findById(parentId)
                .orElseThrow(() -> new RuntimeException("User not found: " + parentId));

        // Validate age for each child
        for (ChildEnrollmentForm child : request.getChildren()) {
            if (!validateChildAge(child.getChildDateOfBirth(), program)) {
                int childAge = Period.between(child.getChildDateOfBirth(), LocalDate.now()).getYears();
                throw new RuntimeException(
                        String.format("Child %s (age %d) does not meet the age requirement (%d-%d years) for program: %s",
                                child.getChildName(), childAge, program.getMinAge(), program.getMaxAge(), program.getProgramName()));
            }
        }

        // Save enrollment records (pending payment confirmation)
        for (ChildEnrollmentForm child : request.getChildren()) {
            SoccerEnrollment enrollment = new SoccerEnrollment();
            enrollment.setParent(parent);
            enrollment.setProgram(program);
            enrollment.setChildName(child.getChildName());
            enrollment.setChildDateOfBirth(child.getChildDateOfBirth());
            enrollment.setEmergencyContact(child.getEmergencyContact());
            soccerEnrollmentRepository.save(enrollment);
        }

        // Create Stripe checkout session for the program fee
        try {
            int numberOfChildren = request.getChildren().size();
            long priceInCents = program.getPrice().multiply(BigDecimal.valueOf(100)).longValue();

            SessionCreateParams params = SessionCreateParams.builder()
                    .setMode(SessionCreateParams.Mode.PAYMENT)
                    .setSuccessUrl(successUrl + "?session_id={CHECKOUT_SESSION_ID}")
                    .setCancelUrl(cancelUrl)
                    .setCustomerEmail(parent.getEmail())
                    .addLineItem(
                            SessionCreateParams.LineItem.builder()
                                    .setQuantity((long) numberOfChildren)
                                    .setPriceData(
                                            SessionCreateParams.LineItem.PriceData.builder()
                                                    .setCurrency("usd")
                                                    .setUnitAmount(priceInCents)
                                                    .setProductData(
                                                            SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                                                    .setName(program.getProgramName())
                                                                    .setDescription(program.getDescription() != null
                                                                            ? program.getDescription()
                                                                            : "Soccer program enrollment")
                                                                    .build()
                                                    )
                                                    .build()
                                    )
                                    .build()
                    )
                    .putMetadata("userId", parentId.toString())
                    .putMetadata("soccerProgramId", program.getId().toString())
                    .putMetadata("type", TransactionType.SOCCER_PROGRAM.name())
                    .build();

            Session session = Session.create(params);
            logger.info("Created Stripe checkout session for soccer enrollment: user={}, program={}",
                    parentId, program.getId());
            return new CheckoutSessionResponse(session.getUrl());

        } catch (StripeException e) {
            logger.error("Failed to create Stripe checkout session for soccer enrollment", e);
            throw new RuntimeException("Failed to create checkout session: " + e.getMessage());
        }
    }
}
