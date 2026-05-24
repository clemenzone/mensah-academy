package com.mensahacademy.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

/**
 * DTO representing a child's enrollment form for a soccer program.
 */
public class ChildEnrollmentForm {

    @NotBlank(message = "Child name is required")
    private String childName;

    @NotNull(message = "Child date of birth is required")
    private LocalDate childDateOfBirth;

    @NotBlank(message = "Emergency contact is required")
    private String emergencyContact;

    public ChildEnrollmentForm() {
    }

    public String getChildName() {
        return childName;
    }

    public void setChildName(String childName) {
        this.childName = childName;
    }

    public LocalDate getChildDateOfBirth() {
        return childDateOfBirth;
    }

    public void setChildDateOfBirth(LocalDate childDateOfBirth) {
        this.childDateOfBirth = childDateOfBirth;
    }

    public String getEmergencyContact() {
        return emergencyContact;
    }

    public void setEmergencyContact(String emergencyContact) {
        this.emergencyContact = emergencyContact;
    }
}
