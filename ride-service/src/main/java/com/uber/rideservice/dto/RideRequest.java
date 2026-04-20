package com.uber.rideservice.dto;

import com.fasterxml.jackson.annotation.JsonAlias;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request payload used to create a new ride.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class RideRequest {
    /** Rider creating the trip request. */
    @NotBlank(message = "Rider ID is required")
    private String riderId;

    /** Pickup latitude in decimal degrees. */
    @NotNull(message = "Pickup latitude is required")
    @JsonAlias("pickupLattitude")
    private Double pickupLatitude;

    /** Pickup longitude in decimal degrees. */
    @NotNull(message = "Pickup longitude is required")
    private Double pickupLongitude;

    /** Human-readable pickup location. */
    @NotBlank(message = "Pickup address is required")
    private String pickupAddress;

    /** Drop latitude in decimal degrees. */
    @NotNull(message = "Dropoff latitude is required")
    private Double dropLatitude;

    /** Drop longitude in decimal degrees. */
    @NotNull(message = "Dropoff longitude is required")
    private Double dropLongitude;

    /** Human-readable drop location. */
    @NotBlank(message = "Dropoff address is required")
    private String dropAddress;
}
