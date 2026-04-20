package com.uber.locationservice.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.uber.locationservice.dto.DriverLocationRequest;
import com.uber.locationservice.dto.NearByDriverResponse;
import com.uber.locationservice.service.LocationService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Exposes REST endpoints for updating and querying driver locations.
 */
@RestController
@RequestMapping("/api/v1/locations")
@Slf4j
@RequiredArgsConstructor
public class LocationController {

    /** Service that manages location data in Redis. */
    private final LocationService locationService;

    /**
     * Updates the current coordinates of a driver.
     *
     * @param driverLocationRequest driver location payload
     * @return success message
     */
    @PostMapping("/drivers/update")
    public ResponseEntity<String> updateDriverLocation(
        @RequestBody DriverLocationRequest driverLocationRequest
    ) {
        locationService.updateDriverLocation(driverLocationRequest);
        return ResponseEntity.ok("Driver Location Updated");
    }

    /**
     * Returns nearby drivers around the supplied coordinates.
     *
     * @param latitude center latitude
     * @param longitude center longitude
     * @param radius search radius in kilometers
     * @return nearby drivers sorted by distance
     */
    @GetMapping("/drivers/nearby")
    public ResponseEntity<List<NearByDriverResponse>> getNearByDrivers(
        @RequestParam double latitude,
        @RequestParam double longitude,
        @RequestParam (defaultValue = "5.0") double radius
    ) {
        return ResponseEntity.ok(locationService.findNearbyDrivers(latitude, longitude, radius));
    }

    /**
     * Removes a driver from the active location index.
     *
     * @param driverId driver identifier
     * @return success message
     */
    @DeleteMapping("/driver/driverId")
    public ResponseEntity<String> removeDriver(
        @PathVariable String driverId
    ) {
        locationService.removeDriver(driverId);
        return ResponseEntity.ok("Driver removed!!");
    }
}
