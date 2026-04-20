package com.uber.matchingservice.client;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import com.uber.matchingservice.dto.NearByDriverResponse;

/**
 * HTTP client wrapper for querying nearby drivers from the location service.
 */
@Component
public class LocationServiceClient {

    /** Reusable response type for the nearby-driver list endpoint. */
    private static final ParameterizedTypeReference<List<NearByDriverResponse>> NEARBY_DRIVER_LIST =
            new ParameterizedTypeReference<>() {
            };

    /** Rest client configured with the location-service base URL. */
    private final RestClient restClient;

    /**
     * Creates the client with the configured location-service base URL.
     *
     * @param locationServiceUrl base URL for the location service
     */
    public LocationServiceClient(@Value("${location.service.url}") String locationServiceUrl) {
        this.restClient = RestClient.builder()
                .baseUrl(locationServiceUrl)
                .build();
    }

    /**
     * Fetches drivers near a pickup point within the supplied radius.
     *
     * @param latitude pickup latitude
     * @param longitude pickup longitude
     * @param radius search radius in kilometers
     * @return nearby drivers, or an empty list when none are available
     */
    public List<NearByDriverResponse> getNearByDrivers(
            double latitude,
            double longitude,
            double radius) {
        List<NearByDriverResponse> response = restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/api/v1/locations/drivers/nearby")
                        .queryParam("latitude", latitude)
                        .queryParam("longitude", longitude)
                        .queryParam("radius", radius)
                        .build())
                .retrieve()
                .body(NEARBY_DRIVER_LIST);

        return response == null ? List.of() : response;
    }
}
