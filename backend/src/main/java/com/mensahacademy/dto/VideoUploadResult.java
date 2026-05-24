package com.mensahacademy.dto;

/**
 * DTO representing the result of a video upload to the video provider.
 */
public class VideoUploadResult {

    private String url;
    private String providerId;
    private Long durationSeconds;

    public VideoUploadResult() {
    }

    public VideoUploadResult(String url, String providerId, Long durationSeconds) {
        this.url = url;
        this.providerId = providerId;
        this.durationSeconds = durationSeconds;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public String getProviderId() {
        return providerId;
    }

    public void setProviderId(String providerId) {
        this.providerId = providerId;
    }

    public Long getDurationSeconds() {
        return durationSeconds;
    }

    public void setDurationSeconds(Long durationSeconds) {
        this.durationSeconds = durationSeconds;
    }
}
