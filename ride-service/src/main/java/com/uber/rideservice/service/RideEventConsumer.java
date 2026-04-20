package com.uber.rideservice.service;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import com.uber.rideservice.event.RideMatchedEvent;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class RideEventConsumer {

    private final RideService rideService;

    @KafkaListener(
        topics = "ride.matched",
        groupId = "ride-service-group"
    )
    public void consumeRideMatchedEvent(RideMatchedEvent rideMatchedEvent) {
        log.info("Received RideMatchedEvent: {}", rideMatchedEvent);
        rideService.updateRideWithDriver(
                rideMatchedEvent.getRideId(),
                rideMatchedEvent.getDriverId());
    }
}