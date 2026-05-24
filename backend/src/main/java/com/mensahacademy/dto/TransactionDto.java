package com.mensahacademy.dto;

import com.mensahacademy.entity.Transaction;
import com.mensahacademy.entity.TransactionStatus;
import com.mensahacademy.entity.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * DTO for returning transaction data to clients.
 */
public class TransactionDto {

    private Long id;
    private BigDecimal amount;
    private String currency;
    private String stripePaymentIntentId;
    private TransactionStatus status;
    private TransactionType type;
    private Long courseId;
    private Long soccerProgramId;
    private LocalDateTime createdAt;

    public TransactionDto() {
    }

    public static TransactionDto fromEntity(Transaction transaction) {
        TransactionDto dto = new TransactionDto();
        dto.setId(transaction.getId());
        dto.setAmount(transaction.getAmount());
        dto.setCurrency(transaction.getCurrency());
        dto.setStripePaymentIntentId(transaction.getStripePaymentIntentId());
        dto.setStatus(transaction.getStatus());
        dto.setType(transaction.getType());
        dto.setCourseId(transaction.getCourseId());
        dto.setSoccerProgramId(transaction.getSoccerProgramId());
        dto.setCreatedAt(transaction.getCreatedAt());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getStripePaymentIntentId() {
        return stripePaymentIntentId;
    }

    public void setStripePaymentIntentId(String stripePaymentIntentId) {
        this.stripePaymentIntentId = stripePaymentIntentId;
    }

    public TransactionStatus getStatus() {
        return status;
    }

    public void setStatus(TransactionStatus status) {
        this.status = status;
    }

    public TransactionType getType() {
        return type;
    }

    public void setType(TransactionType type) {
        this.type = type;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public Long getSoccerProgramId() {
        return soccerProgramId;
    }

    public void setSoccerProgramId(Long soccerProgramId) {
        this.soccerProgramId = soccerProgramId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
