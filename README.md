# Bangalore Microservice Simulation

This repository now includes a standalone Bun-based frontend in `frontend/` that runs a fixed Bangalore ride-hailing demo against the existing Spring services.

## Ports

- `location-service`: `8082`
- `matching-service`: `8084`
- `ride-service`: `8085`
- frontend Vite dev server: `5173`

## Prerequisites

- Docker and Docker Compose
- Java 21
- Bun
- Local MySQL and Redis/Kafka support from `docker-compose.yml`

## Run The Demo

1. Start infrastructure:

   ```bash
   docker-compose up -d
   ```

2. Start `location-service`:

   ```bash
   cd location-service
   ./mvnw spring-boot:run
   ```

3. Start `matching-service`:

   ```bash
   cd matching-service
   ./mvnw spring-boot:run
   ```

4. Start `ride-service`:

   ```bash
   cd ride-service
   ./mvnw spring-boot:run
   ```

5. Start the frontend:

   ```bash
   cd frontend
   bun install
   bun run dev
   ```

6. Open `http://localhost:5173`.

## Frontend Notes

- The frontend expects Bun as the package manager and runtime.
- API base URLs are configured through `frontend/.env.example`.
- Opening the page autostarts the scripted simulation with `3` riders and `8` cars.
- Replay resets the local simulation state and reruns the scenario without refreshing the browser.

## Backend Notes

- CORS is enabled in `ride-service`, `location-service`, and `matching-service` for `http://localhost:5173`.
- No new business endpoints were added in `matching-service`; the frontend infers Kafka flow from observed backend state changes and Redis GEO lookups.
