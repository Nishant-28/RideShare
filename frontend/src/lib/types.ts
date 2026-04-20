export type NodeId =
  | "Whitefield"
  | "Indiranagar"
  | "MG Road"
  | "Koramangala"
  | "Electronic City"
  | "Jayanagar"
  | "Hebbal"
  | "Yelahanka";

export type DriverState =
  | "roaming"
  | "assigned"
  | "to_pickup"
  | "in_ride"
  | "returning";

export type RiderState =
  | "pending"
  | "waiting"
  | "matched"
  | "onboard"
  | "completed"
  | "stalled";

export type RideStatusValue =
  | "REQUESTED"
  | "MATCHING"
  | "ACCEPTED"
  | "DRIVER_ARRIVING"
  | "RIDE_STARTED"
  | "COMPLETED"
  | "CANCELLED";

export interface CityNode {
  id: NodeId;
  label: string;
  latitude: number;
  longitude: number;
  x: number;
  y: number;
}

export interface CityEdge {
  id: string;
  from: NodeId;
  to: NodeId;
  distanceKm: number;
}

export interface CityGraph {
  nodes: Record<NodeId, CityNode>;
  nodeList: CityNode[];
  edges: CityEdge[];
  adjacency: Record<NodeId, NodeId[]>;
  edgeMap: Record<string, CityEdge>;
}

export interface DriverSeed {
  id: string;
  currentEdge: readonly [NodeId, NodeId];
  edgeProgress: number;
  speed: number;
  routeLoop: NodeId[];
}

export interface SimulationDriver extends DriverSeed {
  state: DriverState;
  lat: number;
  lng: number;
  screenX: number;
  screenY: number;
  assignedRideId: string | null;
  currentNodeId: NodeId | null;
  targetNodeId: NodeId | null;
  pendingNodes: NodeId[];
  activeRoute: NodeId[];
}

export interface RiderScenario {
  id: string;
  pickupNode: NodeId;
  dropNode: NodeId;
  requestAtMs: number;
}

export interface RiderView extends RiderScenario {
  state: RiderState;
  rideId: string | null;
  driverId: string | null;
  backendStatus: RideStatusValue | null;
  requestedAtMs: number | null;
  acceptedAtMs: number | null;
  startedAtMs: number | null;
  completedAtMs: number | null;
  stallDetectedAtMs: number | null;
  lastError: string | null;
}

export interface RideRequestPayload {
  riderId: string;
  pickupLatitude: number;
  pickupLongitude: number;
  pickupAddress: string;
  dropLatitude: number;
  dropLongitude: number;
  dropAddress: string;
}

export interface RideResponse {
  id: string;
  riderId: string;
  driverId: string | null;
  pickupLatitude: number;
  pickupLongitude: number;
  pickupAddress: string;
  dropoffLatitude: number;
  dropoffLongitude: number;
  dropoffAddress: string;
  status: RideStatusValue;
  estimatedFare: number;
  actualFare: number;
  createdAt: string | null;
  updatedAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
}

export interface DriverLocationPayload {
  driverId: string;
  latitude: number;
  longitude: number;
}

export interface NearByDriverResponse {
  driverId: string;
  latitude: number;
  longitude: number;
  distanceInKm: number;
}

export interface NearbyLookupSnapshot {
  rideId: string;
  riderId: string;
  latitude: number;
  longitude: number;
  radius: number;
  queriedAtMs: number;
  candidates: NearByDriverResponse[];
  error: string | null;
}

export interface TimelineEvent {
  id: string;
  atMs: number;
  title: string;
  detail: string;
  service: "ride-service" | "matching-service" | "location-service" | "frontend";
  emphasis: "neutral" | "success" | "warning" | "danger";
  inferred?: boolean;
}

export interface SimulationSnapshot {
  elapsedMs: number;
  drivers: SimulationDriver[];
  riders: RiderView[];
  nearbyLookups: NearbyLookupSnapshot[];
  timeline: TimelineEvent[];
  completed: boolean;
}

export interface ServiceHealthSnapshot {
  service: "ride-service" | "location-service" | "matching-service";
  ok: boolean;
  status: string;
  checkedAt: string;
  description: string;
}
