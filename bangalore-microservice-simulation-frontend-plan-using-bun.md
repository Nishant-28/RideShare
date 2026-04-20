# Bangalore Microservice Simulation Frontend Plan Using Bun

## Summary
Build a separate `frontend/` app with `React + TypeScript + Vite`, managed with `Bun` for package installation, local dev, and production build. The frontend will auto-run a fixed Bangalore ride-hailing simulation where `3 riders + 8 cars` move on screen while continuously calling your Spring microservices.

The browser remains the simulation driver, as chosen. It will push driver coordinates to `location-service`, create rides in `ride-service`, observe ride status transitions caused by Kafka and the matching service, and present the whole flow as a small-city teaching demo.

## Tooling and Project Setup
- Frontend directory: `frontend/`
- Package/runtime tool: `Bun`
- App stack: `React + TypeScript + Vite`
- Package commands:
  - install: `bun install`
  - dev: `bun run dev`
  - build: `bun run build`
  - preview: `bun run preview`
- Recommended scaffold: `bun create vite frontend --template react-ts`
- Keep the frontend standalone rather than embedding it into Spring.

## Architecture
- Frontend owns the scripted simulation loop and all visual movement.
- Backend remains the source of truth for ride lifecycle and driver matching.
- Frontend directly calls:
  - `location-service` for driver location updates and nearby-driver lookups
  - `ride-service` for ride creation and lifecycle state
  - actuator endpoints for service health
- `matching-service` stays internal and is visualized indirectly through health status and ride state changes.
- Use polling for v1, not WebSockets.

## Bangalore Scenario Spec
- Map style: stylized Bangalore, not real map tiles.
- Fixed labeled zones:
  - `Whitefield`
  - `Indiranagar`
  - `MG Road`
  - `Koramangala`
  - `Electronic City`
  - `Jayanagar`
  - `Hebbal`
  - `Yelahanka`
- Each zone has a fixed approximate lat/lng so Redis GEO queries stay meaningful.
- Cars follow predefined road paths between these zones.
- The story runs once automatically on page load and can be restarted with `Replay Simulation`.
- Scripted ride sequence:
1. `rider-1`: Whitefield -> MG Road at `t=5s`
2. `rider-2`: Koramangala -> Electronic City at `t=22s`
3. `rider-3`: Hebbal -> Indiranagar at `t=40s`
- Cars:
  - `driver-1` through `driver-8`
  - deterministic roaming paths
  - slightly varied speed per driver for more natural motion

## Backend Call Flow
- Every `2s`, frontend posts all driver positions to:
  - `POST /api/v1/locations/drivers/update`
- At each scripted rider trigger, frontend creates a ride with:
  - `POST /api/v1/rides/request`
- After creating a ride, frontend polls:
  - `GET /api/v1/rides/{rideId}` every `2s`
- When a ride reaches `ACCEPTED`, the matched driver is visually attached to that ride.
- When the assigned car reaches pickup, frontend calls:
  - `PUT /api/v1/rides/{rideId}/start`
- When the car reaches drop, frontend calls:
  - `PUT /api/v1/rides/{rideId}/complete`
- Immediately after each ride request, frontend queries:
  - `GET /api/v1/locations/drivers/nearby`
  - and displays the candidate list as the Redis GEO result
- Every `5s`, frontend polls:
  - `ride-service/actuator/health`
  - `matching-service/actuator/health`
  - `location-service/actuator/health`

## UI Composition
- Full-screen layout.
- Left: animated Bangalore SVG map with roads, labels, car markers, rider markers, pickup/drop pins, and active routes.
- Right: teaching panel with:
  - simulation phase
  - service health cards
  - ride status cards
  - matched driver details
  - nearby-driver Redis results
  - event timeline
- Timeline entries:
  - `Ride requested -> ride.requested`
  - `Matching in progress`
  - `Driver assigned -> ride.matched`
  - `Ride started`
  - `Ride completed`

## Important Public APIs, Interfaces, and Types
- Existing backend endpoints used unchanged:
  - `POST /api/v1/locations/drivers/update`
  - `GET /api/v1/locations/drivers/nearby`
  - `POST /api/v1/rides/request`
  - `GET /api/v1/rides/{rideId}`
  - `PUT /api/v1/rides/{rideId}/start`
  - `PUT /api/v1/rides/{rideId}/complete`
  - `GET /actuator/health`
- New frontend env vars:
  - `VITE_RIDE_API_BASE`
  - `VITE_LOCATION_API_BASE`
  - `VITE_MATCHING_API_BASE`
- New frontend types:
  - `SimDriver`
  - `SimRider`
  - `SimRideSession`
  - `MapNode`
  - `TimelineEvent`
  - `ServiceHealthSnapshot`

## Implementation Plan
1. Scaffold `frontend/` with Bun + Vite React TypeScript.
2. Add Bun scripts and `.env.example` for service base URLs.
3. Build the stylized Bangalore SVG map and road graph.
4. Implement a simulation engine that ticks every `250ms` and manages actor movement.
5. Add Bun-managed API client modules for ride, location, and health polling.
6. Implement ride orchestration logic that maps visual states to backend calls.
7. Build the right-side teaching panel and event timeline.
8. Add CORS config to `ride-service`, `matching-service`, and `location-service`.
9. Update README/run docs with Bun-based frontend startup instructions.

## Test Cases and Scenarios
- Driver location updates succeed every cycle.
- Nearby-driver query returns cars near the scripted pickup points.
- Each scripted ride progresses through:
  - `MATCHING`
  - `ACCEPTED`
  - `RIDE_STARTED`
  - `COMPLETED`
- Replay resets all local state and starts the story from the beginning.
- Temporary backend slowness does not duplicate `start` or `complete` calls.
- If matching never returns a driver, the UI marks the ride as stalled and keeps the app stable.
- If a health endpoint is down, the system panel reflects it without breaking the simulation.

## Assumptions and Defaults
- Bun is used as the frontend package manager and script runner; React + Vite remains the UI stack.
- v1 is a local teaching/demo application.
- No login, no user interaction, and no operator controls beyond replay.
- Matching-service will not gain new public APIs in v1.
- Frontend keeps the visual driver registry locally because `location-service` does not expose a full active-driver list.
- v1 uses polling only and does not add WebSockets or a backend simulation orchestrator.
- The first version is a fixed story, not an endless loop.
