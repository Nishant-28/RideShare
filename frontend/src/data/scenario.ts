import type { DriverSeed, RiderScenario } from "../lib/types";

export const driverSeeds: DriverSeed[] = [
  {
    id: "driver-1",
    currentEdge: ["Whitefield", "Indiranagar"],
    edgeProgress: 0.18,
    speed: 0.34,
    routeLoop: [
      "Whitefield",
      "Indiranagar",
      "MG Road",
      "Hebbal",
      "MG Road",
      "Indiranagar",
    ],
  },
  {
    id: "driver-2",
    currentEdge: ["Koramangala", "Electronic City"],
    edgeProgress: 0.12,
    speed: 0.37,
    routeLoop: [
      "Koramangala",
      "Electronic City",
      "Jayanagar",
      "Koramangala",
      "Indiranagar",
      "Koramangala",
    ],
  },
  {
    id: "driver-3",
    currentEdge: ["Hebbal", "Yelahanka"],
    edgeProgress: 0.22,
    speed: 0.31,
    routeLoop: ["Hebbal", "Yelahanka", "Hebbal", "MG Road", "Hebbal"],
  },
  {
    id: "driver-4",
    currentEdge: ["Whitefield", "Indiranagar"],
    edgeProgress: 0.62,
    speed: 0.39,
    routeLoop: [
      "Whitefield",
      "Indiranagar",
      "Koramangala",
      "Electronic City",
      "Koramangala",
      "MG Road",
      "Indiranagar",
    ],
  },
  {
    id: "driver-5",
    currentEdge: ["Jayanagar", "Koramangala"],
    edgeProgress: 0.41,
    speed: 0.36,
    routeLoop: [
      "Jayanagar",
      "Koramangala",
      "MG Road",
      "Hebbal",
      "MG Road",
      "Koramangala",
    ],
  },
  {
    id: "driver-6",
    currentEdge: ["MG Road", "Indiranagar"],
    edgeProgress: 0.57,
    speed: 0.33,
    routeLoop: [
      "MG Road",
      "Indiranagar",
      "Whitefield",
      "Indiranagar",
      "Koramangala",
      "MG Road",
    ],
  },
  {
    id: "driver-7",
    currentEdge: ["Electronic City", "Koramangala"],
    edgeProgress: 0.54,
    speed: 0.35,
    routeLoop: [
      "Electronic City",
      "Koramangala",
      "Indiranagar",
      "Whitefield",
      "Indiranagar",
      "Koramangala",
    ],
  },
  {
    id: "driver-8",
    currentEdge: ["MG Road", "Hebbal"],
    edgeProgress: 0.28,
    speed: 0.3,
    routeLoop: ["MG Road", "Hebbal", "Yelahanka", "Hebbal", "MG Road"],
  },
];

export const riderScenario: RiderScenario[] = [
  {
    id: "rider-1",
    pickupNode: "Whitefield",
    dropNode: "MG Road",
    requestAtMs: 5000,
  },
  {
    id: "rider-2",
    pickupNode: "Koramangala",
    dropNode: "Electronic City",
    requestAtMs: 22000,
  },
  {
    id: "rider-3",
    pickupNode: "Hebbal",
    dropNode: "Indiranagar",
    requestAtMs: 40000,
  },
];
