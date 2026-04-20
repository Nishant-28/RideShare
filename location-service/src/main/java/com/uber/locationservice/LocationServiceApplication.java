package com.uber.locationservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Entry point for the location-service Spring Boot application.
 */
@SpringBootApplication
public class LocationServiceApplication {

	/**
	 * Boots the location-service application context.
	 *
	 * @param args runtime arguments passed to the JVM
	 */
	public static void main(String[] args) {
		SpringApplication.run(LocationServiceApplication.class, args);
	}

}
