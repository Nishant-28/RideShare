package com.uber.rideservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Entry point for the ride-service Spring Boot application.
 */
@SpringBootApplication
public class RideServiceApplication {

	/**
	 * Boots the ride-service application context.
	 *
	 * @param args runtime arguments passed to the JVM
	 */
	public static void main(String[] args) {
		SpringApplication.run(RideServiceApplication.class, args);
	}

}
