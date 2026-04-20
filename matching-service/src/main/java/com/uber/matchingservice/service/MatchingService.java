package com.uber.matchingservice.service;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import com.uber.matchingservice.client.LocationServiceClient;
import com.uber.matchingservice.dto.NearByDriverResponse;
import com.uber.matchingservice.event.RideMatchedEvent;
import com.uber.matchingservice.event.RideRequestedEvent;

/**
 * Matches incoming ride requests with the best nearby driver.
 */
@Service
public class MatchingService {

    /** Logger for matching workflow events. */
    private static final Logger log = LoggerFactory.getLogger(MatchingService.class);

    /** Client used to fetch nearby drivers from the location service. */
    private final LocationServiceClient locationServiceClient;
    /** Kafka producer used to publish ride match results. */
    private final KafkaTemplate<String, String> kafkaTemplate;

    /** Topic that receives successful ride-driver match results. */
    private static final String RIDE_MATCHED_TOPIC = "ride.matched";
    /** Default radius used when searching for available drivers. */
    private static final double DEFAULT_SEARCH_RADIUS_KM = 5.0;

    /**
     * Creates the matching service with its required collaborators.
     *
     * @param locationServiceClient location-service client
     * @param kafkaTemplate Kafka producer for match events
     */
    public MatchingService(LocationServiceClient locationServiceClient, KafkaTemplate<String, String> kafkaTemplate) {
        this.locationServiceClient = locationServiceClient;
        this.kafkaTemplate = kafkaTemplate;
    }

    /**
     * Searches for a nearby driver and publishes the best match to Kafka.
     *
     * @param event ride request received from Kafka
     */
    public void matchDriverForRide(RideRequestedEvent event) {
        List<NearByDriverResponse> nearByDrivers = locationServiceClient.getNearByDrivers(
                event.getPickupLatitude(),
                event.getPickupLongitude(),
                DEFAULT_SEARCH_RADIUS_KM);

        if (nearByDrivers.isEmpty()) {
            log.info("No nearby drivers found for rideId: {}", event.getRideId());
            return;
        }

        // Pick the driver with the highest composite score.
        Optional<NearByDriverResponse> bestDriver = findBestDriver(nearByDrivers);

        if (bestDriver.isEmpty()) {
            log.info("No nearby drivers found for rideId: {}", event.getRideId());
            return;
        }

        NearByDriverResponse assignedDriver = bestDriver.get();

        // Publish the winning driver assignment for downstream services.
        RideMatchedEvent matchedEvent = new RideMatchedEvent(
                event.getRideId(),
                event.getRiderId(),
                assignedDriver.getDriverId(),
                assignedDriver.getLatitude(),
                assignedDriver.getLongitude(),
                assignedDriver.getDistanceInKm());

        kafkaTemplate.send(RIDE_MATCHED_TOPIC, event.getRideId(), matchedEvent.toPayload());

        log.info("Published RideMatchedEvent for rideId: {} with driverId: {}", event.getRideId(),
                assignedDriver.getDriverId());
    }

    /**
     * Picks the best driver using a simple weighted distance and rating score.
     *
     * @param drivers candidate nearby drivers
     * @return highest scoring driver, if one exists
     */
    private Optional<NearByDriverResponse> findBestDriver(
            List<NearByDriverResponse> drivers) {

        double distanceWeight = 0.7;
        double ratingWeight = 0.3;

        return drivers.stream()
                .max(Comparator.comparingDouble(driver -> {
                    double distanceScore = 1.0 / (driver.getDistanceInKm() + 0.1);
                    double simulatedRating = 4.0 + Math.random();
                    return (distanceWeight * distanceScore) + (ratingWeight * simulatedRating);
                }));
    }
}
