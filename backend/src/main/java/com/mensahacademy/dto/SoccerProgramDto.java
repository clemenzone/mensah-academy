package com.mensahacademy.dto;

import com.mensahacademy.entity.SoccerProgram;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * DTO for returning soccer program data to clients.
 */
public class SoccerProgramDto {

    private Long id;
    private String programName;
    private String description;
    private String schedule;
    private Integer minAge;
    private Integer maxAge;
    private BigDecimal price;
    private String accommodationDetails;
    private String mealPlanDetails;
    private boolean isResidential;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public SoccerProgramDto() {
    }

    public static SoccerProgramDto fromEntity(SoccerProgram program) {
        SoccerProgramDto dto = new SoccerProgramDto();
        dto.setId(program.getId());
        dto.setProgramName(program.getProgramName());
        dto.setDescription(program.getDescription());
        dto.setSchedule(program.getSchedule());
        dto.setMinAge(program.getMinAge());
        dto.setMaxAge(program.getMaxAge());
        dto.setPrice(program.getPrice());
        dto.setAccommodationDetails(program.getAccommodationDetails());
        dto.setMealPlanDetails(program.getMealPlanDetails());
        dto.setResidential(program.isResidential());
        dto.setCreatedAt(program.getCreatedAt());
        dto.setUpdatedAt(program.getUpdatedAt());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getProgramName() {
        return programName;
    }

    public void setProgramName(String programName) {
        this.programName = programName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getSchedule() {
        return schedule;
    }

    public void setSchedule(String schedule) {
        this.schedule = schedule;
    }

    public Integer getMinAge() {
        return minAge;
    }

    public void setMinAge(Integer minAge) {
        this.minAge = minAge;
    }

    public Integer getMaxAge() {
        return maxAge;
    }

    public void setMaxAge(Integer maxAge) {
        this.maxAge = maxAge;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public String getAccommodationDetails() {
        return accommodationDetails;
    }

    public void setAccommodationDetails(String accommodationDetails) {
        this.accommodationDetails = accommodationDetails;
    }

    public String getMealPlanDetails() {
        return mealPlanDetails;
    }

    public void setMealPlanDetails(String mealPlanDetails) {
        this.mealPlanDetails = mealPlanDetails;
    }

    public boolean isResidential() {
        return isResidential;
    }

    public void setResidential(boolean residential) {
        isResidential = residential;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
