package com.mensahacademy.service;

import com.mensahacademy.dto.VideoUploadResult;
import org.springframework.web.multipart.MultipartFile;

/**
 * Abstraction for video hosting providers (Vimeo, Cloudflare Stream, Mux).
 * Implementations handle the actual communication with the external video API.
 */
public interface VideoProviderService {

    /**
     * Uploads a video file to the video provider.
     *
     * @param file the video file to upload
     * @return VideoUploadResult containing the playback URL, provider ID, and duration
     * @throws VideoProviderException if the upload fails
     */
    VideoUploadResult uploadVideo(MultipartFile file);

    /**
     * Retrieves the playback URL for a video from the provider.
     *
     * @param videoProviderId the external ID assigned by the video provider
     * @return the playback URL for embedding
     */
    String getPlaybackUrl(String videoProviderId);

    /**
     * Deletes a video from the video provider.
     *
     * @param videoProviderId the external ID assigned by the video provider
     */
    void deleteVideo(String videoProviderId);
}
