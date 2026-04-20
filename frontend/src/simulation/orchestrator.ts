import { config } from "../lib/config";
import type {
  NearbyLookupSnapshot,
  NodeId,
  RiderScenario,
  RiderView,
  RideResponse,
  SimulationSnapshot,
  TimelineEvent,
} from "../lib/types";
import { getNode } from "../data/cityGraph";
import * as locationApi from "../api/locationApi";
import * as rideApi from "../api/rideApi";
import type { SimulationEngine } from "./engine";

interface RuntimeRider extends RiderView {
  requestDispatched: boolean;
  startedCommandSent: boolean;
  completedCommandSent: boolean;
  attachedToDriver: boolean;
  pollerId: number | null;
}

export class SimulationOrchestrator {
  private readonly engine: SimulationEngine;
  private readonly riders = new Map<string, RuntimeRider>();
  private readonly timeline: TimelineEvent[] = [];
  private readonly nearbyLookups: NearbyLookupSnapshot[] = [];
  private lastElapsedMs = 0;
  private disposed = false;
  private eventCounter = 0;
  private interactiveRiderCounter = 1;

  constructor(engine: SimulationEngine, riderScenario: RiderScenario[]) {
    this.engine = engine;

    for (const rider of riderScenario) {
      this.riders.set(rider.id, {
        ...rider,
        state: "pending",
        rideId: null,
        driverId: null,
        backendStatus: null,
        requestedAtMs: null,
        acceptedAtMs: null,
        startedAtMs: null,
        completedAtMs: null,
        stallDetectedAtMs: null,
        lastError: null,
        requestDispatched: false,
        startedCommandSent: false,
        completedCommandSent: false,
        attachedToDriver: false,
        pollerId: null,
      });
    }

    this.pushEvent({
      atMs: 0,
      title: "Simulation armed",
      detail:
        "Frontend animation is live. Ride requests can be sent interactively or via sequence.",
      service: "frontend",
      emphasis: "neutral",
    });
  }

  requestRideInteractive(pickupNode: NodeId, dropNode: NodeId): void {
    const id = `user-rider-${this.interactiveRiderCounter++}`;
    const rider: RuntimeRider = {
      id,
      pickupNode,
      dropNode,
      requestAtMs: this.lastElapsedMs,
      state: "pending",
      rideId: null,
      driverId: null,
      backendStatus: null,
      requestedAtMs: null,
      acceptedAtMs: null,
      startedAtMs: null,
      completedAtMs: null,
      stallDetectedAtMs: null,
      lastError: null,
      requestDispatched: false,
      startedCommandSent: false,
      completedCommandSent: false,
      attachedToDriver: false,
      pollerId: null,
    };
    this.riders.set(id, rider);
    // The tick() will pick this up in the next loop since requestAtMs <= lastElapsedMs
  }

  tick(elapsedMs: number): void {
    this.lastElapsedMs = elapsedMs;

    for (const rider of this.riders.values()) {
      if (!rider.requestDispatched && elapsedMs >= rider.requestAtMs) {
        rider.requestDispatched = true;
        void this.dispatchRideRequest(rider.id);
      }

      if (
        rider.state === "waiting" &&
        rider.requestedAtMs !== null &&
        elapsedMs - rider.requestedAtMs >= config.stalledAfterMs &&
        rider.stallDetectedAtMs === null
      ) {
        rider.state = "stalled";
        rider.stallDetectedAtMs = elapsedMs;
        this.pushEvent({
          atMs: elapsedMs,
          title: `${rider.id} is stalled`,
          detail:
            "No ACCEPTED status has been observed after 15 seconds. The frontend keeps polling for a late match.",
          service: "frontend",
          emphasis: "warning",
        });
      }

      if (
        rider.rideId &&
        rider.driverId &&
        !rider.startedCommandSent &&
        this.engine.isDriverAtPickup(rider.driverId, rider.rideId)
      ) {
        rider.startedCommandSent = true;
        void this.sendStartRide(rider.id);
      }

      if (
        rider.rideId &&
        rider.driverId &&
        rider.state === "onboard" &&
        !rider.completedCommandSent &&
        this.engine.isDriverAtDrop(rider.driverId, rider.rideId)
      ) {
        rider.completedCommandSent = true;
        void this.sendCompleteRide(rider.id);
      }
    }
  }

  getSnapshot(driversSnapshot: SimulationSnapshot["drivers"]): SimulationSnapshot {
    const riders = Array.from(this.riders.values())
      .map((rider) => this.publicRider(rider))
      .sort((left, right) => left.requestAtMs - right.requestAtMs);

    const completed = riders.every(
      (rider) => rider.state === "completed" || rider.state === "stalled",
    );

    return {
      elapsedMs: this.lastElapsedMs,
      drivers: driversSnapshot,
      riders,
      nearbyLookups: [...this.nearbyLookups].sort(
        (left, right) => right.queriedAtMs - left.queriedAtMs,
      ),
      timeline: [...this.timeline].sort((left, right) => right.atMs - left.atMs),
      completed,
    };
  }

  dispose(): void {
    this.disposed = true;
    for (const rider of this.riders.values()) {
      if (rider.pollerId !== null) {
        window.clearInterval(rider.pollerId);
        rider.pollerId = null;
      }
    }
  }

  private async dispatchRideRequest(riderId: string): Promise<void> {
    const rider = this.riders.get(riderId);
    if (!rider || this.disposed) {
      return;
    }

    const pickupNode = getNode(rider.pickupNode);
    const dropNode = getNode(rider.dropNode);
    rider.state = "waiting";
    rider.requestedAtMs = this.lastElapsedMs;

    this.pushEvent({
      atMs: this.lastElapsedMs,
      title: `${rider.id} requested a ride`,
      detail: `${pickupNode.label} -> ${dropNode.label} was posted to ride-service.`,
      service: "ride-service",
      emphasis: "neutral",
    });

    try {
      const response = await rideApi.requestRide({
        riderId: rider.id,
        pickupLatitude: pickupNode.latitude,
        pickupLongitude: pickupNode.longitude,
        pickupAddress: pickupNode.label,
        dropLatitude: dropNode.latitude,
        dropLongitude: dropNode.longitude,
        dropAddress: dropNode.label,
      });

      if (this.disposed) {
        return;
      }

      rider.rideId = response.id;
      rider.backendStatus = response.status;

      this.pushEvent({
        atMs: this.lastElapsedMs,
        title: `ride-service created ride ${response.id}`,
        detail:
          "The ride is now in MATCHING. Matching-service will react to the ride.requested Kafka topic.",
        service: "ride-service",
        emphasis: "neutral",
      });

      this.pushEvent({
        atMs: this.lastElapsedMs,
        title: "Kafka handoff inferred",
        detail:
          "The frontend cannot read Kafka directly, so it infers ride.requested -> matching-service from the ride status transition.",
        service: "matching-service",
        emphasis: "neutral",
        inferred: true,
      });

      await this.lookupNearbyDrivers(rider, response);
      this.startRidePolling(rider.id);
      void this.pollRide(rider.id);
    } catch (error) {
      rider.state = "stalled";
      rider.lastError = error instanceof Error ? error.message : "Ride request failed";
      rider.stallDetectedAtMs = this.lastElapsedMs;
      this.pushEvent({
        atMs: this.lastElapsedMs,
        title: `${rider.id} request failed`,
        detail: rider.lastError,
        service: "ride-service",
        emphasis: "danger",
      });
    }
  }

  private async lookupNearbyDrivers(
    rider: RuntimeRider,
    response: RideResponse,
  ): Promise<void> {
    try {
      const candidates = await locationApi.getNearbyDrivers({
        latitude: response.pickupLatitude,
        longitude: response.pickupLongitude,
        radius: config.nearbyRadiusKm,
      });

      this.nearbyLookups.push({
        rideId: response.id,
        riderId: rider.id,
        latitude: response.pickupLatitude,
        longitude: response.pickupLongitude,
        radius: config.nearbyRadiusKm,
        queriedAtMs: this.lastElapsedMs,
        candidates,
        error: null,
      });

      this.pushEvent({
        atMs: this.lastElapsedMs,
        title: `Redis GEO returned ${candidates.length} candidates`,
        detail:
          "This mirrors the location-service nearby search that matching-service performs while selecting a driver.",
        service: "location-service",
        emphasis: candidates.length > 0 ? "success" : "warning",
        inferred: true,
      });
    } catch (error) {
      this.nearbyLookups.push({
        rideId: response.id,
        riderId: rider.id,
        latitude: response.pickupLatitude,
        longitude: response.pickupLongitude,
        radius: config.nearbyRadiusKm,
        queriedAtMs: this.lastElapsedMs,
        candidates: [],
        error:
          error instanceof Error ? error.message : "Nearby driver lookup failed",
      });

      this.pushEvent({
        atMs: this.lastElapsedMs,
        title: "Nearby lookup failed",
        detail:
          error instanceof Error ? error.message : "Location-service request failed",
        service: "location-service",
        emphasis: "danger",
      });
    }
  }

  private startRidePolling(riderId: string): void {
    const rider = this.riders.get(riderId);
    if (!rider || rider.pollerId !== null || !rider.rideId) {
      return;
    }

    rider.pollerId = window.setInterval(() => {
      void this.pollRide(riderId);
    }, config.ridePollIntervalMs);
  }

  private async pollRide(riderId: string): Promise<void> {
    const rider = this.riders.get(riderId);
    if (!rider || !rider.rideId || this.disposed) {
      return;
    }

    try {
      const response = await rideApi.getRide(rider.rideId);
      this.consumeRideUpdate(rider, response);
    } catch (error) {
      rider.lastError = error instanceof Error ? error.message : "Ride poll failed";
      this.pushEvent({
        atMs: this.lastElapsedMs,
        title: `Polling issue for ${rider.id}`,
        detail: rider.lastError,
        service: "ride-service",
        emphasis: "warning",
      });
    }
  }

  private consumeRideUpdate(rider: RuntimeRider, response: RideResponse): void {
    rider.backendStatus = response.status;

    if (response.status === "ACCEPTED" && response.driverId && !rider.attachedToDriver) {
      rider.state = "matched";
      rider.driverId = response.driverId;
      rider.acceptedAtMs = this.lastElapsedMs;
      rider.attachedToDriver = true;
      rider.stallDetectedAtMs = null;
      this.engine.assignRide(
        response.driverId,
        response.id,
        rider.pickupNode,
        rider.dropNode,
      );

      this.pushEvent({
        atMs: this.lastElapsedMs,
        title: `ride.matched observed for ${rider.id}`,
        detail: `${response.driverId} was attached after matching-service completed its Kafka flow.`,
        service: "matching-service",
        emphasis: "success",
        inferred: true,
      });

      this.pushEvent({
        atMs: this.lastElapsedMs,
        title: "Driver dispatched",
        detail: `${response.driverId} is en route to ${rider.pickupNode}.`,
        service: "frontend",
        emphasis: "neutral",
      });
    }

    if (response.status === "RIDE_STARTED" && rider.state !== "onboard") {
      rider.state = "onboard";
      rider.startedAtMs = rider.startedAtMs ?? this.lastElapsedMs;
      if (rider.driverId) {
        this.engine.beginRide(rider.driverId, response.id, rider.dropNode);
      }
      this.pushEvent({
        atMs: this.lastElapsedMs,
        title: "Ride in progress",
        detail: `Driver ${rider.driverId} picked up ${rider.id}. En route to ${rider.dropNode}.`,
        service: "ride-service",
        emphasis: "success",
      });
    }

    if (response.status === "COMPLETED" && rider.state !== "completed") {
      rider.state = "completed";
      rider.completedAtMs = rider.completedAtMs ?? this.lastElapsedMs;
      if (rider.driverId) {
        this.engine.releaseDriver(rider.driverId);
      }
      if (rider.pollerId !== null) {
        window.clearInterval(rider.pollerId);
        rider.pollerId = null;
      }
      this.pushEvent({
        atMs: this.lastElapsedMs,
        title: "Ride finalized",
        detail: `${rider.id} has reached the destination and paid.`,
        service: "ride-service",
        emphasis: "success",
      });
    }
  }

  private async sendStartRide(riderId: string): Promise<void> {
    const rider = this.riders.get(riderId);
    if (!rider || !rider.rideId) {
      return;
    }

    this.pushEvent({
      atMs: this.lastElapsedMs,
      title: "Boarding started",
      detail: `Driver arrived at ${rider.pickupNode}. Waiting for passenger...`,
      service: "frontend",
      emphasis: "neutral",
    });

    try {
      const response = await rideApi.startRide(rider.rideId);
      rider.state = "onboard";
      rider.startedAtMs = this.lastElapsedMs;

      if (rider.driverId) {
        this.engine.beginRide(rider.driverId, response.id, rider.dropNode);
      }

      this.pushEvent({
        atMs: this.lastElapsedMs,
        title: `${rider.id} entered the car`,
        detail:
          "The driver reached pickup and boarding delay finished. Advanced ride-service to RIDE_STARTED.",
        service: "ride-service",
        emphasis: "success",
      });
    } catch (error) {
      rider.startedCommandSent = false;
      rider.lastError = error instanceof Error ? error.message : "Start ride failed";
      this.pushEvent({
        atMs: this.lastElapsedMs,
        title: `Start failed for ${rider.id}`,
        detail: rider.lastError,
        service: "ride-service",
        emphasis: "warning",
      });
    }
  }

  private async sendCompleteRide(riderId: string): Promise<void> {
    const rider = this.riders.get(riderId);
    if (!rider || !rider.rideId) {
      return;
    }

    this.pushEvent({
      atMs: this.lastElapsedMs,
      title: "Arrived at destination",
      detail: `Waiting for ${rider.id} to alight...`,
      service: "frontend",
      emphasis: "neutral",
    });

    try {
      await rideApi.completeRide(rider.rideId);
      rider.state = "completed";
      rider.completedAtMs = this.lastElapsedMs;

      if (rider.driverId) {
        this.engine.releaseDriver(rider.driverId);
      }

      if (rider.pollerId !== null) {
        window.clearInterval(rider.pollerId);
        rider.pollerId = null;
      }

      this.pushEvent({
        atMs: this.lastElapsedMs,
        title: `${rider.id} completed`,
        detail:
          "Drop marker reached and delay finished. Finalized in ride-service.",
        service: "ride-service",
        emphasis: "success",
      });
    } catch (error) {
      rider.completedCommandSent = false;
      rider.lastError = error instanceof Error ? error.message : "Complete ride failed";
      this.pushEvent({
        atMs: this.lastElapsedMs,
        title: `Complete failed for ${rider.id}`,
        detail: rider.lastError,
        service: "ride-service",
        emphasis: "warning",
      });
    }
  }

  private publicRider(rider: RuntimeRider): RiderView {
    return {
      id: rider.id,
      pickupNode: rider.pickupNode,
      dropNode: rider.dropNode,
      requestAtMs: rider.requestAtMs,
      state: rider.state,
      rideId: rider.rideId,
      driverId: rider.driverId,
      backendStatus: rider.backendStatus,
      requestedAtMs: rider.requestedAtMs,
      acceptedAtMs: rider.acceptedAtMs,
      startedAtMs: rider.startedAtMs,
      completedAtMs: rider.completedAtMs,
      stallDetectedAtMs: rider.stallDetectedAtMs,
      lastError: rider.lastError,
    };
  }

  private pushEvent(
    event: Omit<TimelineEvent, "id">,
  ): void {
    this.timeline.push({
      id: `event-${this.eventCounter++}`,
      ...event,
    });
  }
}
