package com.mensahacademy.service;

import com.mensahacademy.dto.VideoUploadResult;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

/**
 * Stub implementation of VideoProviderService simulating Vimeo API interactions.
 * In production, this would use the Vimeo API SDK to upload, retrieve, and delete videos.
 */
@Service
public class VimeoVideoProviderService implements VideoProviderService {

    private static final Logger logger = LoggerFactory.getLogger(VimeoVideoProviderService.class);

    @Override
    public VideoUploadResult uploadVideo(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new VideoProviderException("Video file is empty or null");
        }

        logger.info("Simulating video upload to Vimeo: filename={}, size={} bytes",
                file.getOriginalFilename(), file.getSize());

        // Simulate provider response
        String providerId = "vimeo_" + UUID.randomUUID().toString();
        String playbackUrl = "https://player.vimeo.com/video/" + providerId;

        // Estimate duration based on file size (rough simulation: ~1MB per 10 seconds)
        long estimatedDuration = Math.max(30, file.getSize() / (1024 * 100));

        logger.info("Video upload simulated successfully: providerId={}, url={}", providerId, playbackUrl);

        return new VideoUploadResult(playbackUrl, providerId, estimatedDuration);
    }

    @Override
    public String getPlaybackUrl(String videoProviderId) {
        if (videoProviderId == null || videoProviderId.isBlank()) {
            throw new VideoProviderException("Video provider ID is required");
        }

        logger.info("Retrieving playback URL for video: providerId={}", videoProviderId);
        return "https://player.vimeo.com/video/" + videoProviderId;
    }

    @Override
    public void deleteVideo(String videoProviderId) {
        if (videoProviderId == null || videoProviderId.isBlank()) {
            throw new VideoProviderException("Video provider ID is required");
        }

        logger.info("Simulating video deletion from Vimeo: providerId={}", videoProviderId);
        // In production, this would call the Vimeo API to delete the video
    }
}
