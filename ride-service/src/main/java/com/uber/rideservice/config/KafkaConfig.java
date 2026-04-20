package com.uber.rideservice.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

/**
 * Declares Kafka topics used by the ride service.
 */
@Configuration
public class KafkaConfig {

    /**
     * Creates the topic that carries new ride request events.
     *
     * @return topic definition for ride request messages
     */
    @Bean
    public NewTopic rideRequestedTopic() {
        return TopicBuilder.name("ride.requested")
                .partitions(3)
                .replicas(1)
                .build();
    }

    /**
     * Creates the topic that carries ride-to-driver matching results.
     *
     * @return topic definition for ride match messages
     */
    @Bean
    public NewTopic rideMatchedTopic() {
        return TopicBuilder.name("ride.matched")
                .partitions(3)
                .replicas(1)
                .build();
    }
}
