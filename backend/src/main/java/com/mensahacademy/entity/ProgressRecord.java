package com.mensahacademy.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "progress_records")
public class ProgressRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    private Long videoLessonId;

    private Long assignmentId;

    private Long quizId;

    @Enumerated(EnumType.STRING)
    private ProgressItemType itemType;

    private boolean completed;

    private Double watchPercentage;

    private LocalDateTime completedAt;

    public ProgressRecord() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public Course getCourse() {
        return course;
    }

    public void setCourse(Course course) {
        this.course = course;
    }

    public Long getVideoLessonId() {
        return videoLessonId;
    }

    public void setVideoLessonId(Long videoLessonId) {
        this.videoLessonId = videoLessonId;
    }

    public Long getAssignmentId() {
        return assignmentId;
    }

    public void setAssignmentId(Long assignmentId) {
        this.assignmentId = assignmentId;
    }

    public Long getQuizId() {
        return quizId;
    }

    public void setQuizId(Long quizId) {
        this.quizId = quizId;
    }

    public ProgressItemType getItemType() {
        return itemType;
    }

    public void setItemType(ProgressItemType itemType) {
        this.itemType = itemType;
    }

    public boolean isCompleted() {
        return completed;
    }

    public void setCompleted(boolean completed) {
        this.completed = completed;
    }

    public Double getWatchPercentage() {
        return watchPercentage;
    }

    public void setWatchPercentage(Double watchPercentage) {
        this.watchPercentage = watchPercentage;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }
}
