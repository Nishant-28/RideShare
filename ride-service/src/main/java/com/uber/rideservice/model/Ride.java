package com.uber.rideservice.model;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Persistence model representing a ride in the platform.
 */
@Entity
@Table(name = "rides")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Ride {

    /** Primary key for the ride record. */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Rider who requested the ride. */
    @Column(nullable = false)
    private String riderId;

    /** Driver assigned to fulfill the ride. */
    private String driverId;

    /** Pickup latitude in decimal degrees. */
    @Column(nullable = false)
    private double pickupLatitude;

    /** Pickup longitude in decimal degrees. */
    @Column(nullable = false)
    private double pickupLongitude;

    /** Human-readable pickup location. */
    @Column(nullable = false)
    private String pickupAddress;

    /** Drop latitude in decimal degrees. */
    @Column(nullable = false)
    private double dropLatitude;

    /** Drop longitude in decimal degrees. */
    @Column(nullable = false)
    private double dropLongitude;

    /** Human-readable drop location. */
    @Column(nullable = false)
    private String dropAddress;

    /** Current lifecycle state of the ride. */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RideStatus status;

    /** Estimated fare calculated when the ride is created. */
    private double estimatedFare;
    /** Final fare after ride completion. */
    private double actualFare;

    /** Timestamp when the ride row was inserted. */
    @CreationTimestamp
    private LocalDateTime createdAt;

    /** Timestamp when the ride row was last modified. */
    @UpdateTimestamp
    private LocalDateTime updatedAt;

    /** Timestamp when the rider trip begins. */
    private LocalDateTime startedAt;
    /** Timestamp when the rider trip ends. */
    private LocalDateTime completedAt;
}
