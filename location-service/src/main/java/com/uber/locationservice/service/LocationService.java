package com.uber.locationservice.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.geo.Circle;
import org.springframework.data.geo.Distance;
import org.springframework.data.geo.GeoResults;
import org.springframework.data.geo.Metrics;
import org.springframework.data.geo.Point;
import org.springframework.data.redis.connection.RedisGeoCommands;
import org.springframework.data.redis.connection.RedisGeoCommands.GeoLocation;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import com.uber.locationservice.dto.DriverLocationRequest;
import com.uber.locationservice.dto.NearByDriverResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Stores driver positions in Redis and performs geospatial lookups.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class LocationService {

    /** Redis client used for geospatial driver storage. */
    private final RedisTemplate<String, String> redisTemplate;

    /** Redis key containing the active geospatial driver index. */
    private static final String DRIVER_GEO_KEY = "drivers:locations";

    /**
     * Updates the stored coordinates for a driver in Redis GEO.
     *
     * @param driverLocationRequest driver identifier and coordinates
     */
    public void updateDriverLocation(DriverLocationRequest driverLocationRequest) {
        log.info("Updating location for Drivers: {}", driverLocationRequest.getDriverId());

        Point driverPoint = new Point(
                driverLocationRequest.getLongitude(),
                driverLocationRequest.getLatitude());

        redisTemplate.opsForGeo().add(
                DRIVER_GEO_KEY,
                driverPoint,
                driverLocationRequest.getDriverId());

        log.info("Location updated for driver {}", driverLocationRequest.getDriverId());
    }

    /**
     * Finds drivers near the provided coordinates using the Redis geospatial index.
     *
     * @param latitude center latitude
     * @param longitude center longitude
     * @param radius search radius in kilometers
     * @return drivers sorted by proximity
     */
    public List<NearByDriverResponse> findNearbyDrivers(
            final double latitude,
            final double longitude,
            final double radius) {

        Circle searchArea = new Circle(
                new Point(longitude, latitude),
                new Distance(radius, Metrics.KILOMETERS));

        GeoResults<GeoLocation<String>> results = redisTemplate.opsForGeo().radius(
                DRIVER_GEO_KEY,
                searchArea,
                RedisGeoCommands.GeoRadiusCommandArgs
                        .newGeoRadiusArgs()
                        .includeCoordinates()
                        .includeDistance()
                        .sortAscending()
                        .limit(10));

        List<NearByDriverResponse> nearbyDrivers = new ArrayList<>();

        if (results != null) {
            results.getContent().forEach(result -> {
                RedisGeoCommands.GeoLocation<String> location = result.getContent();
                nearbyDrivers.add(new NearByDriverResponse(
                        location.getName(),
                        location.getPoint().getY(),
                        location.getPoint().getX(),
                        result.getDistance().getValue()));
            });
        }
        log.info("Found {} drivers nearby", nearbyDrivers.size());
        return nearbyDrivers;
    }

    /**
     * Removes a driver from the active Redis GEO index.
     *
     * @param driverId unique driver identifier
     */
    public void removeDriver(final String driverId) {
        log.info("Initiating eviction of driver {} from active spatial index", driverId);
        redisTemplate.opsForGeo().remove(DRIVER_GEO_KEY, driverId);
    }
}
