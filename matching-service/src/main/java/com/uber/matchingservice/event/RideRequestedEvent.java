package com.uber.matchingservice.event;

/**
 * Event consumed from Kafka when a rider requests a new ride.
 */
public class RideRequestedEvent {
    /** Unique ride identifier. */
    private String rideId;
    /** Rider linked to the ride. */
    private String riderId;
    /** Pickup latitude in decimal degrees. */
    private double pickupLatitude;
    /** Pickup longitude in decimal degrees. */
    private double pickupLongitude;
    /** Human-readable pickup location. */
    private String pickupAddress;
    /** Drop latitude in decimal degrees. */
    private double dropLatitude;
    /** Drop longitude in decimal degrees. */
    private double dropLongitude;
    /** Human-readable drop location. */
    private String dropAddress;

    /** Default constructor for serialization frameworks. */
    public RideRequestedEvent() {
    }

    /**
     * Creates a ride-requested event payload.
     *
     * @param rideId ride identifier
     * @param riderId rider identifier
     * @param pickupLatitude pickup latitude
     * @param pickupLongitude pickup longitude
     * @param pickupAddress pickup address
     * @param dropLatitude drop latitude
     * @param dropLongitude drop longitude
     * @param dropAddress drop address
     */
    public RideRequestedEvent(String rideId, String riderId, double pickupLatitude, double pickupLongitude,
            String pickupAddress, double dropLatitude, double dropLongitude, String dropAddress) {
        this.rideId = rideId;
        this.riderId = riderId;
        this.pickupLatitude = pickupLatitude;
        this.pickupLongitude = pickupLongitude;
        this.pickupAddress = pickupAddress;
        this.dropLatitude = dropLatitude;
        this.dropLongitude = dropLongitude;
        this.dropAddress = dropAddress;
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

    /** @return pickup latitude */
    public double getPickupLatitude() {
        return pickupLatitude;
    }

    /** @param pickupLatitude pickup latitude */
    public void setPickupLatitude(double pickupLatitude) {
        this.pickupLatitude = pickupLatitude;
    }

    /** @return pickup longitude */
    public double getPickupLongitude() {
        return pickupLongitude;
    }

    /** @param pickupLongitude pickup longitude */
    public void setPickupLongitude(double pickupLongitude) {
        this.pickupLongitude = pickupLongitude;
    }

    /** @return pickup address */
    public String getPickupAddress() {
        return pickupAddress;
    }

    /** @param pickupAddress pickup address */
    public void setPickupAddress(String pickupAddress) {
        this.pickupAddress = pickupAddress;
    }

    /** @return drop latitude */
    public double getDropLatitude() {
        return dropLatitude;
    }

    /** @param dropLatitude drop latitude */
    public void setDropLatitude(double dropLatitude) {
        this.dropLatitude = dropLatitude;
    }

    /** @return drop longitude */
    public double getDropLongitude() {
        return dropLongitude;
    }

    /** @param dropLongitude drop longitude */
    public void setDropLongitude(double dropLongitude) {
        this.dropLongitude = dropLongitude;
    }

    /** @return drop address */
    public String getDropAddress() {
        return dropAddress;
    }

    /** @param dropAddress drop address */
    public void setDropAddress(String dropAddress) {
        this.dropAddress = dropAddress;
    }
}
