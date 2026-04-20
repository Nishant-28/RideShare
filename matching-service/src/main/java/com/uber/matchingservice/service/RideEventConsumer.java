package com.uber.matchingservice.service;

import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.json.JsonParser;
import org.springframework.boot.json.JsonParserFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import com.uber.matchingservice.event.RideRequestedEvent;

/**
 * Kafka consumer that receives ride requests and triggers driver matching.
 */
@Service
public class RideEventConsumer {

    /** Logger for Kafka consumption events. */
    private static final Logger log = LoggerFactory.getLogger(RideEventConsumer.class);
    /** Shared JSON parser used to decode inbound payloads. */
    private static final JsonParser JSON_PARSER = JsonParserFactory.getJsonParser();

    /** Matching service that handles assignment logic. */
    private final MatchingService matchingService;

    /**
     * Creates the consumer with the matching-service dependency.
     *
     * @param matchingService service that performs driver selection
     */
    public RideEventConsumer(MatchingService matchingService) {
        this.matchingService = matchingService;
    }

    /**
     * Consumes ride request messages from Kafka and forwards them for matching.
     *
     * @param payload raw JSON message received from Kafka
     */
    @KafkaListener(topics = "ride.requested", groupId = "matching-service-group")
    public void consumeRideRequestedEvent(String payload) {
        try {
            RideRequestedEvent event = parseRideRequestedEvent(payload);
            matchingService.matchDriverForRide(event);
        } catch (Exception e) {
            log.error("Error processing RideRequestedEvent payload: {}", payload, e);
        }
    }

    /**
     * Converts the raw JSON payload into a strongly typed event object.
     *
     * @param payload raw Kafka payload
     * @return parsed ride request event
     */
    private RideRequestedEvent parseRideRequestedEvent(String payload) {
        Map<String, Object> eventMap = JSON_PARSER.parseMap(payload);
        RideRequestedEvent event = new RideRequestedEvent();
        event.setRideId(asString(eventMap.get("rideId")));
        event.setRiderId(asString(eventMap.get("riderId")));
        event.setPickupLatitude(asDouble(eventMap.get("pickupLatitude")));
        event.setPickupLongitude(asDouble(eventMap.get("pickupLongitude")));
        event.setPickupAddress(asString(eventMap.get("pickupAddress")));
        event.setDropLatitude(asDouble(eventMap.get("dropLatitude")));
        event.setDropLongitude(asDouble(eventMap.get("dropLongitude")));
        event.setDropAddress(asString(eventMap.get("dropAddress")));
        return event;
    }

    /**
     * Safely converts an arbitrary object into a string.
     *
     * @param value raw value
     * @return string representation or {@code null}
     */
    private String asString(Object value) {
        return value == null ? null : value.toString();
    }

    /**
     * Safely converts an arbitrary object into a double value.
     *
     * @param value raw value
     * @return parsed numeric value
     */
    private double asDouble(Object value) {
        if (value instanceof Number number) {
            return number.doubleValue();
        }
        return value == null ? 0.0 : Double.parseDouble(value.toString());
    }
}
