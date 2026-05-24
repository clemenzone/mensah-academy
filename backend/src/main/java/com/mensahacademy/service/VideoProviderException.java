package com.mensahacademy.service;

/**
 * Exception thrown when a video provider operation fails.
 */
public class VideoProviderException extends RuntimeException {

    public VideoProviderException(String message) {
        super(message);
    }

    public VideoProviderException(String message, Throwable cause) {
        super(message, cause);
    }
}
