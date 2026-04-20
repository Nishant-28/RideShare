package com.uber.rideservice.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.uber.rideservice.dto.RideRequest;
import com.uber.rideservice.dto.RideResponse;
import com.uber.rideservice.service.RideService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;

/**
 * Exposes REST endpoints for requesting and managing rides.
 */
@RestController
@RequestMapping("/api/v1/rides")
@Slf4j
@RequiredArgsConstructor
public class RideController {
    /** Coordinates ride-related business operations. */
    private final RideService rideService;

    /**
     * Creates a new ride request for a rider.
     *
     * @param rideRequest incoming ride request payload
     * @return created ride details
     */
    @PostMapping("/request")
    public ResponseEntity<RideResponse> requestRide(
            @Valid @RequestBody RideRequest rideRequest) {
        log.info("Received ride request: {}", rideRequest.getRiderId());
        RideResponse response = rideService.requestRide(rideRequest);
        return ResponseEntity.ok(response);
    }

    /**
     * Fetches a ride by its unique identifier.
     *
     * @param rideId ride identifier
     * @return current ride state
     */
    @GetMapping("/{rideId}")
    public ResponseEntity<RideResponse> getRideById(@PathVariable String rideId) {
        log.info("Fetching status for ride: {}", rideId);
        RideResponse response = rideService.getRideById(rideId);
        return ResponseEntity.ok(response);
    }

    /**
     * Returns all rides requested by a rider.
     *
     * @param riderId rider identifier
     * @return rides ordered by creation time
     */
    @GetMapping("/rider/{riderId}")
    public ResponseEntity<List<RideResponse>> getRidesByRider(
            @PathVariable String riderId) {
        return ResponseEntity.ok(rideService.getRidesByRider(riderId));
    }

    /**
     * Marks an accepted ride as started.
     *
     * @param rideId ride identifier
     * @return updated ride details
     */
    @PutMapping("/{rideId}/start")
    public ResponseEntity<RideResponse> startRide(
            @PathVariable String rideId) {
        return ResponseEntity.ok(rideService.startRide(rideId));
    }


    /**
     * Marks an active ride as completed.
     *
     * @param rideId ride identifier
     * @return updated ride details
     */
    @PutMapping("/{rideId}/complete")
    public ResponseEntity<RideResponse> completeRide(
            @PathVariable String rideId) {
        return ResponseEntity.ok(rideService.completeRide(rideId));
    }

    /**
     * Cancels a ride regardless of its current assignment state.
     *
     * @param rideId ride identifier
     * @return updated ride details
     */
    @PutMapping("/{rideId}/cancel")
    public ResponseEntity<RideResponse> cancelRide(
            @PathVariable String rideId) {
        return ResponseEntity.ok(rideService.cancelRide(rideId));
    }
}
