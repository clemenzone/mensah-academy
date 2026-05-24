package com.mensahacademy.dto;

import com.mensahacademy.entity.Enrollment;

import java.time.LocalDateTime;

/**
 * DTO for returning enrollment data to clients.
 */
public class EnrollmentDto {

    private Long id;
    private Long courseId;
    private String courseTitle;
    private String courseCategory;
    private String teacherName;
    private LocalDateTime enrolledAt;

    public EnrollmentDto() {
    }

    public static EnrollmentDto fromEntity(Enrollment enrollment) {
        EnrollmentDto dto = new EnrollmentDto();
        dto.setId(enrollment.getId());
        dto.setCourseId(enrollment.getCourse().getId());
        dto.setCourseTitle(enrollment.getCourse().getTitle());
        dto.setCourseCategory(enrollment.getCourse().getCategory());
        dto.setTeacherName(enrollment.getCourse().getTeacher().getFullName());
        dto.setEnrolledAt(enrollment.getEnrolledAt());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public String getCourseTitle() {
        return courseTitle;
    }

    public void setCourseTitle(String courseTitle) {
        this.courseTitle = courseTitle;
    }

    public String getCourseCategory() {
        return courseCategory;
    }

    public void setCourseCategory(String courseCategory) {
        this.courseCategory = courseCategory;
    }

    public String getTeacherName() {
        return teacherName;
    }

    public void setTeacherName(String teacherName) {
        this.teacherName = teacherName;
    }

    public LocalDateTime getEnrolledAt() {
        return enrolledAt;
    }

    public void setEnrolledAt(LocalDateTime enrolledAt) {
        this.enrolledAt = enrolledAt;
    }
}
