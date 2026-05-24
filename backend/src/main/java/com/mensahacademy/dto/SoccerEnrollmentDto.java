package com.mensahacademy.dto;

import com.mensahacademy.entity.SoccerEnrollment;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * DTO for returning soccer enrollment data to clients.
 */
public class SoccerEnrollmentDto {

    private Long id;
    private Long programId;
    private String programName;
    private String childName;
    private LocalDate childDateOfBirth;
    private String emergencyContact;
    private LocalDateTime enrolledAt;

    public SoccerEnrollmentDto() {
    }

    public static SoccerEnrollmentDto fromEntity(SoccerEnrollment enrollment) {
        SoccerEnrollmentDto dto = new SoccerEnrollmentDto();
        dto.setId(enrollment.getId());
        dto.setProgramId(enrollment.getProgram().getId());
        dto.setProgramName(enrollment.getProgram().getProgramName());
        dto.setChildName(enrollment.getChildName());
        dto.setChildDateOfBirth(enrollment.getChildDateOfBirth());
        dto.setEmergencyContact(enrollment.getEmergencyContact());
        dto.setEnrolledAt(enrollment.getEnrolledAt());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getProgramId() {
        return programId;
    }

    public void setProgramId(Long programId) {
        this.programId = programId;
    }

    public String getProgramName() {
        return programName;
    }

    public void setProgramName(String programName) {
        this.programName = programName;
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

    public LocalDateTime getEnrolledAt() {
        return enrolledAt;
    }

    public void setEnrolledAt(LocalDateTime enrolledAt) {
        this.enrolledAt = enrolledAt;
    }
}
