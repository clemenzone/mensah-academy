package com.mensahacademy.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

/**
 * Implementation of EmailService using Spring Mail.
 */
@Service
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;
    private final String fromEmail;
    private final String baseUrl;

    public EmailServiceImpl(JavaMailSender mailSender,
                            @Value("${app.mail.from}") String fromEmail,
                            @Value("${app.base-url}") String baseUrl) {
        this.mailSender = mailSender;
        this.fromEmail = fromEmail;
        this.baseUrl = baseUrl;
    }

    @Override
    public void sendVerificationEmail(String toEmail, String fullName, String verificationToken) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Verify your Mensah Academy account");
            message.setText(String.format(
                    "Hello %s,\n\n" +
                    "Thank you for registering with Mensah Academy.\n\n" +
                    "Please verify your email by clicking the link below:\n" +
                    "%s/api/auth/verify-email?token=%s\n\n" +
                    "If you did not create an account, please ignore this email.\n\n" +
                    "Best regards,\nMensah Academy Team",
                    fullName, baseUrl, verificationToken));

            mailSender.send(message);
        } catch (Exception e) {
            // Log but don't fail registration if email sending fails
            System.err.println("Failed to send verification email to " + toEmail + ": " + e.getMessage());
        }
    }

    @Override
    public void sendTeacherInvitationEmail(String toEmail, String fullName, String temporaryPassword) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Welcome to Mensah Academy - Teacher Invitation");
            message.setText(String.format(
                    "Hello %s,\n\n" +
                    "You have been invited to join Mensah Academy as a Teacher.\n\n" +
                    "Your account has been created with the following credentials:\n" +
                    "Email: %s\n" +
                    "Temporary Password: %s\n\n" +
                    "Please log in at %s and change your password immediately.\n\n" +
                    "Best regards,\nMensah Academy Team",
                    fullName, toEmail, temporaryPassword, baseUrl));

            mailSender.send(message);
        } catch (Exception e) {
            // Log but don't fail teacher creation if email sending fails
            System.err.println("Failed to send teacher invitation email to " + toEmail + ": " + e.getMessage());
        }
    }
}
