package com.uber.rideservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.uber.rideservice.model.Ride;

/**
 * Repository for ride persistence operations.
 */
public interface RideRepository extends JpaRepository<Ride, Long> {

    /**
     * Finds all rides for a rider, ordered from newest to oldest.
     *
     * @param riderId rider identifier
     * @return rides for the given rider
     */
    List<Ride> findByRiderIdOrderByCreatedAtDesc(String riderId);

}
