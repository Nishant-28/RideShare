import { useState } from "react";
import { formatClock } from "../lib/time";
import type {
  NodeId,
  ServiceHealthSnapshot,
  SimulationSnapshot,
} from "../lib/types";
import { cityGraph } from "../data/cityGraph";
import { EventTimeline } from "./EventTimeline";
import { HealthStrip } from "./HealthStrip";
import { Legend } from "./Legend";
import { RideQueue } from "./RideQueue";

export function SystemPanel({
  simulation,
  health,
  onReplay,
  onRequestRide,
}: {
  simulation: SimulationSnapshot;
  health: ServiceHealthSnapshot[];
  onReplay: () => void;
  onRequestRide: (pickup: NodeId, drop: NodeId) => void;
}) {
  const [pickup, setPickup] = useState<NodeId>("Whitefield");
  const [drop, setDrop] = useState<NodeId>("MG Road");

  const handleBook = () => {
    if (pickup === drop) {
      alert("Pickup and drop nodes must be different.");
      return;
    }
    onRequestRide(pickup, drop);
  };

  return (
    <div className="system-panel">
      <section className="panel-card panel-card--hero">
        <div className="panel-card__header">
          <div>
            <p className="eyebrow">Interactive Demo</p>
            <h2>Bangalore ride flow</h2>
          </div>
          <button type="button" className="replay-button" onClick={onReplay}>
            Reset
          </button>
        </div>
        <p className="hero-copy">
          Book rides interactively or watch the scripted sequence. Real-world map
          tiles and realistic delays for boarding and dropping off.
        </p>
        <div className="hero-stats">
          <span>{formatClock(simulation.elapsedMs)} elapsed</span>
          <span>{simulation.completed ? "Scenario complete" : "Simulation active"}</span>
        </div>
      </section>

      <section className="panel-card">
        <p className="section-title">Book a Ride</p>
        <div style={{ display: "grid", gap: "0.8rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
            <div>
              <p className="ride-card__label">Pickup</p>
              <select 
                value={pickup} 
                onChange={(e) => setPickup(e.target.value as NodeId)}
                style={{ width: "100%", padding: "0.5rem", borderRadius: "8px", border: "1px solid #ddd" }}
              >
                {cityGraph.nodeList.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
              </select>
            </div>
            <div>
              <p className="ride-card__label">Drop</p>
              <select 
                value={drop} 
                onChange={(e) => setDrop(e.target.value as NodeId)}
                style={{ width: "100%", padding: "0.5rem", borderRadius: "8px", border: "1px solid #ddd" }}
              >
                {cityGraph.nodeList.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
              </select>
            </div>
          </div>
          <button 
            type="button" 
            className="replay-button" 
            onClick={handleBook}
            style={{ background: "var(--accent)", color: "white" }}
          >
            Request Uber
          </button>
        </div>
      </section>

      <section className="panel-card">
        <p className="section-title">Service Health</p>
        <HealthStrip health={health} />
      </section>

      <section className="panel-card">
        <p className="section-title">Current Ride Queue</p>
        <RideQueue riders={simulation.riders} />
      </section>

      <section className="panel-card">
        <p className="section-title">Redis Nearby Candidates</p>
        <div className="nearby-list">
          {simulation.nearbyLookups.length === 0 ? (
            <p className="placeholder-copy">
              Candidate lookups appear immediately after each ride request.
            </p>
          ) : (
            simulation.nearbyLookups.map((lookup) => (
              <article key={`${lookup.rideId}-${lookup.queriedAtMs}`} className="nearby-card">
                <div className="nearby-card__header">
                  <div>
                    <p className="ride-card__label">{lookup.riderId}</p>
                    <h3>Ride {lookup.rideId}</h3>
                  </div>
                  <span>{lookup.candidates.length} drivers</span>
                </div>
                {lookup.error ? (
                  <p className="ride-card__error">{lookup.error}</p>
                ) : (
                  <ul className="nearby-card__list">
                    {lookup.candidates.slice(0, 5).map((candidate) => (
                      <li key={`${lookup.rideId}-${candidate.driverId}`}>
                        <span>{candidate.driverId}</span>
                        <span>{candidate.distanceInKm.toFixed(2)} km</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))
          )}
        </div>
      </section>

      <section className="panel-card">
        <p className="section-title">Kafka And Service Timeline</p>
        <EventTimeline events={simulation.timeline} />
      </section>

      <section className="panel-card">
        <p className="section-title">Legend</p>
        <Legend />
      </section>
    </div>
  );
}
