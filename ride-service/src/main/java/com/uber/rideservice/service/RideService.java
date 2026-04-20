package com.uber.rideservice.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import com.uber.rideservice.dto.RideRequest;
import com.uber.rideservice.dto.RideResponse;
import com.uber.rideservice.event.RideRequestedEvent;
import com.uber.rideservice.model.Ride;
import com.uber.rideservice.model.RideStatus;
import com.uber.rideservice.repository.RideRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Handles ride creation, state transitions, and outbound ride events.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class RideService {

    private final RideRepository rideRepository;
    private final KafkaTemplate<String, RideRequestedEvent> kafkaTemplate;

    private static final String RIDE_REQUESTED_TOPIC = "ride.requested";

    /**
     * Creates a ride, publishes its request event, and moves it into matching.
     *
     * @param rideRequest request payload from the API layer
     * @return created ride response
     */
    public RideResponse requestRide(RideRequest rideRequest) {
        Ride ride = new Ride();
        ride.setRiderId(rideRequest.getRiderId());
        ride.setPickupLatitude(rideRequest.getPickupLatitude());
        ride.setPickupLongitude(rideRequest.getPickupLongitude());
        ride.setDropLatitude(rideRequest.getDropLatitude());
        ride.setDropLongitude(rideRequest.getDropLongitude());
        ride.setPickupAddress(rideRequest.getPickupAddress());
        ride.setDropAddress(rideRequest.getDropAddress());
        ride.setStatus(RideStatus.REQUESTED);
        ride.setEstimatedFare(calculateEstimatedFare(rideRequest));

        Ride savedRide = rideRepository.save(ride);

        RideRequestedEvent event = new RideRequestedEvent(
                String.valueOf(savedRide.getId()),
                savedRide.getRiderId(),
                savedRide.getPickupLatitude(),
                savedRide.getPickupLongitude(),
                savedRide.getPickupAddress(),
                savedRide.getDropLatitude(),
                savedRide.getDropLongitude(),
                savedRide.getDropAddress());

        kafkaTemplate.send(RIDE_REQUESTED_TOPIC, String.valueOf(savedRide.getId()), event);

        log.info("Published RideRequestedEvent for rideId: {}", savedRide.getId());

        savedRide.setStatus(RideStatus.MATCHING);
        rideRepository.save(savedRide);
        return mapToResponse(savedRide);
    }

    /**
     * Stores the driver selected by the matching service.
     *
     * @param rideId ride identifier
     * @param driverId assigned driver identifier
     */
    public void updateRideWithDriver(String rideId, String driverId) {
        Ride ride = rideRepository.findById(parseRideId(rideId))
                .orElseThrow(() -> new RuntimeException("Ride not found: " + rideId));
        ride.setDriverId(driverId);
        ride.setStatus(RideStatus.ACCEPTED);
        rideRepository.save(ride);
    }

    /**
     * Marks an accepted ride as started.
     *
     * @param rideId ride identifier
     * @return updated ride response
     */
    public RideResponse startRide(String rideId) {
        Ride ride = rideRepository.findById(parseRideId(rideId))
                .orElseThrow(() -> new RuntimeException("Ride not found: " + rideId));

        if (ride.getStatus() != RideStatus.ACCEPTED) {
            throw new RuntimeException("Ride is not in ACCEPTED status");
        }

        ride.setStatus(RideStatus.RIDE_STARTED);
        ride.setStartedAt(LocalDateTime.now());
        rideRepository.save(ride);

        return mapToResponse(ride);
    }

    /**
     * Marks an active ride as completed and records the final fare.
     *
     * @param rideId ride identifier
     * @return updated ride response
     */
    public RideResponse completeRide(String rideId) {
        Ride ride = rideRepository.findById(parseRideId(rideId))
                .orElseThrow(() -> new RuntimeException("Ride not found: " + rideId));

        if (ride.getStatus() != RideStatus.RIDE_STARTED) {
            throw new RuntimeException("Ride cannot be Completed. Current status: " + ride.getStatus());
        }

        ride.setStatus(RideStatus.COMPLETED);
        ride.setCompletedAt(LocalDateTime.now());
        ride.setActualFare(ride.getEstimatedFare());
        rideRepository.save(ride);

        return mapToResponse(ride);
    }

    /**
     * Cancels a ride.
     *
     * @param rideId ride identifier
     * @return updated ride response
     */
    public RideResponse cancelRide(String rideId) {
        Ride ride = rideRepository.findById(parseRideId(rideId))
                .orElseThrow(() -> new RuntimeException("Ride not found: " + rideId));

        ride.setStatus(RideStatus.CANCELLED);
        rideRepository.save(ride);

        return mapToResponse(ride);
    }

    /**
     * Retrieves a ride by id.
     *
     * @param rideId ride identifier
     * @return ride response
     */
    public RideResponse getRideById(String rideId) {
        Ride ride = rideRepository.findById(parseRideId(rideId))
                .orElseThrow(() -> new RuntimeException("Ride not found: " + rideId));
        return mapToResponse(ride);
    }

    /**
     * Retrieves all rides created by a rider.
     *
     * @param riderId rider identifier
     * @return list of ride responses
     */
    public List<RideResponse> getRidesByRider(String riderId) {
        List<Ride> rides = rideRepository.findByRiderIdOrderByCreatedAtDesc(riderId);
        if (rides.isEmpty()) {
            throw new RuntimeException("No rides found for rider: " + riderId);
        }
        return rides.stream().map(this::mapToResponse).toList();
    }

    /**
     * Derives a simple fare estimate from the pickup and drop coordinates.
     *
     * @param rideRequest ride request data
     * @return estimated fare
     */
    private double calculateEstimatedFare(RideRequest rideRequest) {
        double lat1 = rideRequest.getPickupLatitude() - rideRequest.getDropLatitude();
        double lon1 = rideRequest.getPickupLongitude() - rideRequest.getDropLongitude();
        return Math.hypot(lat1, lon1) * 10;
    }

    /**
     * Maps a ride entity into the API response model.
     *
     * @param ride ride entity
     * @return response payload
     */
    private RideResponse mapToResponse(Ride ride) {
        RideResponse response = new RideResponse();
        response.setId(ride.getId() == null ? null : String.valueOf(ride.getId()));
        response.setRiderId(ride.getRiderId());
        response.setDriverId(ride.getDriverId());
        response.setPickupLatitude(ride.getPickupLatitude());
        response.setPickupLongitude(ride.getPickupLongitude());
        response.setPickupAddress(ride.getPickupAddress());
        response.setDropoffLatitude(ride.getDropLatitude());
        response.setDropoffLongitude(ride.getDropLongitude());
        response.setDropoffAddress(ride.getDropAddress());
        response.setStatus(ride.getStatus());
        response.setEstimatedFare(ride.getEstimatedFare());
        response.setActualFare(ride.getActualFare());
        response.setCreatedAt(ride.getCreatedAt());
        response.setStartedAt(ride.getStartedAt());
        response.setCompletedAt(ride.getCompletedAt());
        return response;
    }

    private Long parseRideId(String rideId) {
        try {
            return Long.valueOf(rideId);
        } catch (NumberFormatException ex) {
            throw new RuntimeException("Invalid ride ID: " + rideId, ex);
        }
    }
}
