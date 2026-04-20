package com.uber.rideservice.event;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Kafka event published when a rider creates a new ride request.
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
public class RideRequestedEvent {
    /** Unique ride identifier. */
    private String rideId;
    /** Rider linked to the ride. */
    private String riderId;
    /** Pickup latitude in decimal degrees. */
    private double pickupLatitude;
    /** Pickup longitude in decimal degrees. */
    private double pickupLongitude;
    /** Human-readable pickup location. */
    private String pickupAddress;
    /** Drop latitude in decimal degrees. */
    private double dropLatitude;
    /** Drop longitude in decimal degrees. */
    private double dropLongitude;
    /** Human-readable drop location. */
    private String dropAddress;
}
