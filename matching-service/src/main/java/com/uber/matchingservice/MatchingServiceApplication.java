package com.uber.matchingservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Entry point for the matching-service Spring Boot application.
 */
@SpringBootApplication
public class MatchingServiceApplication {

	/**
	 * Boots the matching-service application context.
	 *
	 * @param args runtime arguments passed to the JVM
	 */
	public static void main(String[] args) {
		SpringApplication.run(MatchingServiceApplication.class, args);
	}

}
