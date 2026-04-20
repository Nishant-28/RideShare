package com.uber.locationservice.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request payload used to update a driver's current location.
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
public class DriverLocationRequest {
    /** Driver identifier. */
    private String driverId;
    /** Driver latitude in decimal degrees. */
    private double latitude;
    /** Driver longitude in decimal degrees. */
    private double longitude;
}
