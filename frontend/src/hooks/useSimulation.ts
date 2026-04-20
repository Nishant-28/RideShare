import { useEffect, useRef, useState } from "react";
import { updateDriverLocation } from "../api/locationApi";
import { driverSeeds, riderScenario } from "../data/scenario";
import { config } from "../lib/config";
import type { NodeId, SimulationSnapshot } from "../lib/types";
import { SimulationEngine } from "../simulation/engine";
import { SimulationOrchestrator } from "../simulation/orchestrator";

export interface SimulationResult {
  snapshot: SimulationSnapshot;
  requestRide: (pickup: NodeId, drop: NodeId) => void;
}

function initialSnapshot(): SimulationSnapshot {
  const engine = new SimulationEngine(driverSeeds);
  return {
    elapsedMs: 0,
    drivers: engine.getSnapshot(),
    riders: [], // Start with empty if we want to rely on interactive mostly, or keep scenario
    nearbyLookups: [],
    timeline: [],
    completed: false,
  };
}

export function useSimulation(replayToken: number): SimulationResult {
  const [snapshot, setSnapshot] = useState<SimulationSnapshot>(initialSnapshot);
  const orchestratorRef = useRef<SimulationOrchestrator | null>(null);

  useEffect(() => {
    const engine = new SimulationEngine(driverSeeds);
    const orchestrator = new SimulationOrchestrator(engine, riderScenario);
    orchestratorRef.current = orchestrator;
    
    let animationFrameId = 0;
    let cancelled = false;
    let lastFrame = performance.now();
    const startedAt = lastFrame;

    const publish = (elapsedMs: number) => {
      if (cancelled) {
        return;
      }

      const nextSnapshot = orchestrator.getSnapshot(engine.getSnapshot());
      setSnapshot({
        ...nextSnapshot,
        elapsedMs,
      });
    };

    const syncDrivers = async () => {
      const drivers = engine.getSnapshot();
      try {
        await Promise.allSettled(
          drivers.map((driver) =>
            updateDriverLocation({
              driverId: driver.id,
              latitude: driver.lat,
              longitude: driver.lng,
            }),
          ),
        );
      } catch (e) {
        // Silently ignore sync errors in simulation
      }
    };

    const tick = (now: number) => {
      const deltaMs = now - lastFrame;
      lastFrame = now;
      const elapsedMs = now - startedAt;
      engine.advance(deltaMs);
      orchestrator.tick(elapsedMs);
      publish(elapsedMs);
      animationFrameId = window.requestAnimationFrame(tick);
    };

    publish(0);
    void syncDrivers();
    const driverSyncId = window.setInterval(syncDrivers, config.driverSyncIntervalMs);
    animationFrameId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(animationFrameId);
      window.clearInterval(driverSyncId);
      orchestrator.dispose();
      orchestratorRef.current = null;
    };
  }, [replayToken]);

  const requestRide = (pickup: NodeId, drop: NodeId) => {
    orchestratorRef.current?.requestRideInteractive(pickup, drop);
  };

  return { snapshot, requestRide };
}
