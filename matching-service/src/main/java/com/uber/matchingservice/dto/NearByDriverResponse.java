package com.uber.matchingservice.dto;

/**
 * DTO returned by the location service for a nearby driver lookup.
 */
public class NearByDriverResponse {
    /** Driver identifier. */
    private String driverId;
    /** Driver latitude in decimal degrees. */
    private double latitude;
    /** Driver longitude in decimal degrees. */
    private double longitude;
    /** Distance from the pickup point in kilometers. */
    private double distanceInKm;

    /** Default constructor for deserialization. */
    public NearByDriverResponse() {
    }

    /**
     * Creates a response with driver and distance details.
     *
     * @param driverId driver identifier
     * @param latitude driver latitude
     * @param longitude driver longitude
     * @param distanceInKm distance from the requested point
     */
    public NearByDriverResponse(String driverId, double latitude, double longitude, double distanceInKm) {
        this.driverId = driverId;
        this.latitude = latitude;
        this.longitude = longitude;
        this.distanceInKm = distanceInKm;
    }

    /** @return driver identifier */
    public String getDriverId() {
        return driverId;
    }

    /** @param driverId driver identifier */
    public void setDriverId(String driverId) {
        this.driverId = driverId;
    }

    /** @return driver latitude */
    public double getLatitude() {
        return latitude;
    }

    /** @param latitude driver latitude */
    public void setLatitude(double latitude) {
        this.latitude = latitude;
    }

    /** @return driver longitude */
    public double getLongitude() {
        return longitude;
    }

    /** @param longitude driver longitude */
    public void setLongitude(double longitude) {
        this.longitude = longitude;
    }

    /** @return distance from pickup point in kilometers */
    public double getDistanceInKm() {
        return distanceInKm;
    }

    /** @param distanceInKm distance from pickup point in kilometers */
    public void setDistanceInKm(double distanceInKm) {
        this.distanceInKm = distanceInKm;
    }
}
