package com.uber.matchingservice.event;

/**
 * Event published to Kafka after the matching service assigns a driver.
 */
public class RideMatchedEvent {

    private String rideId;
    private String riderId;
    private String driverId;
    private double driverLatitude;
    private double driverLongitude;
    private double distanceToPickupKm;

    public RideMatchedEvent() {
    }

    /**
     * Creates a ride-matched event payload.
     *
     * @param rideId ride identifier
     * @param riderId rider identifier
     * @param driverId driver identifier
     * @param driverLatitude driver latitude
     * @param driverLongitude driver longitude
     * @param distanceToPickupKm driver distance to pickup
     */
    public RideMatchedEvent(String rideId, String riderId, String driverId, double driverLatitude,
            double driverLongitude, double distanceToPickupKm) {
        this.rideId = rideId;
        this.riderId = riderId;
        this.driverId = driverId;
        this.driverLatitude = driverLatitude;
        this.driverLongitude = driverLongitude;
        this.distanceToPickupKm = distanceToPickupKm;
    }

    /** @return ride identifier */
    public String getRideId() {
        return rideId;
    }

    /** @param rideId ride identifier */
    public void setRideId(String rideId) {
        this.rideId = rideId;
    }

    /** @return rider identifier */
    public String getRiderId() {
        return riderId;
    }

    /** @param riderId rider identifier */
    public void setRiderId(String riderId) {
        this.riderId = riderId;
    }

    /** @return assigned driver identifier */
    public String getDriverId() {
        return driverId;
    }

    /** @param driverId assigned driver identifier */
    public void setDriverId(String driverId) {
        this.driverId = driverId;
    }

    /** @return driver latitude */
    public double getDriverLatitude() {
        return driverLatitude;
    }

    /** @param driverLatitude driver latitude */
    public void setDriverLatitude(double driverLatitude) {
        this.driverLatitude = driverLatitude;
    }

    /** @return driver longitude */
    public double getDriverLongitude() {
        return driverLongitude;
    }

    /** @param driverLongitude driver longitude */
    public void setDriverLongitude(double driverLongitude) {
        this.driverLongitude = driverLongitude;
    }

    /** @return distance between driver and pickup */
    public double getDistanceToPickupKm() {
        return distanceToPickupKm;
    }

    /** @param distanceToPickupKm distance between driver and pickup */
    public void setDistanceToPickupKm(double distanceToPickupKm) {
        this.distanceToPickupKm = distanceToPickupKm;
    }

    /**
     * Serializes this event into a simple JSON payload for Kafka publishing.
     *
     * @return JSON representation of the event
     */
    public String toPayload() {
        return "{\"rideId\":\"" + escape(rideId)
                + "\",\"riderId\":\"" + escape(riderId)
                + "\",\"driverId\":\"" + escape(driverId)
                + "\",\"driverLatitude\":" + driverLatitude
                + ",\"driverLongitude\":" + driverLongitude
                + ",\"distanceToPickupKm\":" + distanceToPickupKm
                + "}";
    }

    /**
     * Escapes JSON-sensitive characters in string values.
     *
     * @param value raw string value
     * @return escaped string safe for JSON embedding
     */
    private String escape(String value) {
        return value == null ? "" : value.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
