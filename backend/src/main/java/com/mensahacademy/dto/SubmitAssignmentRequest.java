package com.mensahacademy.dto;

/**
 * DTO for submitting an assignment.
 */
public class SubmitAssignmentRequest {

    private String responseText;

    private String fileUrl;

    public SubmitAssignmentRequest() {
    }

    public SubmitAssignmentRequest(String responseText, String fileUrl) {
        this.responseText = responseText;
        this.fileUrl = fileUrl;
    }

    public String getResponseText() {
        return responseText;
    }

    public void setResponseText(String responseText) {
        this.responseText = responseText;
    }

    public String getFileUrl() {
        return fileUrl;
    }

    public void setFileUrl(String fileUrl) {
        this.fileUrl = fileUrl;
    }
}
