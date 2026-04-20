package com.uber.locationservice.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response payload describing a nearby driver and distance from the query point.
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
public class NearByDriverResponse {
    /** Driver identifier. */
    private String driverId;
    /** Driver latitude in decimal degrees. */
    private double latitude;
    /** Driver longitude in decimal degrees. */
    private double longitude;
    /** Distance from the query point in kilometers. */
    private double distanceInKm;
}
