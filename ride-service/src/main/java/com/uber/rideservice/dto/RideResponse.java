package com.uber.rideservice.dto;

import java.time.LocalDateTime;
import com.uber.rideservice.model.RideStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response payload returned for ride operations.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class RideResponse {
    /** Unique ride identifier. */
    private String id;
    /** Rider linked to the ride. */
    private String riderId;
    /** Driver assigned to the ride, if available. */
    private String driverId;
    /** Pickup latitude in decimal degrees. */
    private double pickupLatitude;
    /** Pickup longitude in decimal degrees. */
    private double pickupLongitude;
    /** Human-readable pickup location. */
    private String pickupAddress;
    /** Drop latitude in decimal degrees. */
    private double dropoffLatitude;
    /** Drop longitude in decimal degrees. */
    private double dropoffLongitude;
    /** Human-readable drop location. */
    private String dropoffAddress;
    /** Current ride lifecycle state. */
    private RideStatus status;
    /** Fare estimated at booking time. */
    private double estimatedFare;
    /** Final fare charged after ride completion. */
    private double actualFare;
    /** Timestamp when the ride was created. */
    private LocalDateTime createdAt;
    /** Timestamp when the ride was last updated. */
    private LocalDateTime updatedAt;
    /** Timestamp when the ride started. */
    private LocalDateTime startedAt;
    /** Timestamp when the ride completed. */
    private LocalDateTime completedAt;
}
