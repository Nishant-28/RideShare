export const config = {
  rideApiBase: (import.meta as any).env?.VITE_RIDE_API_BASE ?? "http://localhost:8085",
  locationApiBase: (import.meta as any).env?.VITE_LOCATION_API_BASE ?? "http://localhost:8082",
  matchingApiBase: (import.meta as any).env?.VITE_MATCHING_API_BASE ?? "http://localhost:8084",
  driverSyncIntervalMs: 2000,
  ridePollIntervalMs: 2000,
  healthPollIntervalMs: 5000,
  stalledAfterMs: 15000,
  nearbyRadiusKm: 5,
  mapViewBox: {
    width: 100,
    height: 100,
  },
} as const;

export const serviceRegistry = [
  {
    service: "location-service" as const,
    baseUrl: config.locationApiBase,
  },
  {
    service: "matching-service" as const,
    baseUrl: config.matchingApiBase,
  },
  {
    service: "ride-service" as const,
    baseUrl: config.rideApiBase,
  },
];
