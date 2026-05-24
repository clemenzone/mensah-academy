package com.mensahacademy.service;

/**
 * Service interface for sending transactional emails.
 */
public interface EmailService {

    /**
     * Sends a verification email to the user with the given token.
     *
     * @param toEmail the recipient email address
     * @param fullName the user's full name
     * @param verificationToken the email verification token
     */
    void sendVerificationEmail(String toEmail, String fullName, String verificationToken);

    /**
     * Sends a teacher invitation email with temporary credentials.
     *
     * @param toEmail the recipient email address
     * @param fullName the teacher's full name
     * @param temporaryPassword the temporary password for initial login
     */
    void sendTeacherInvitationEmail(String toEmail, String fullName, String temporaryPassword);
}
