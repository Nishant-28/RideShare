import { MapContainer, TileLayer, useMap } from "react-leaflet";
import type { SimulationSnapshot } from "../lib/types";
import { formatClock } from "../lib/time";
import { CityRoads } from "./CityRoads";
import { DriverMarker } from "./DriverMarker";
import { RiderMarker } from "./RiderMarker";
import { RouteOverlay } from "./RouteOverlay";
import { useEffect } from "react";

function MapResizer() {
  const map = useMap();
  useEffect(() => {
    map.invalidateSize();
  }, [map]);
  return null;
}

export function MapScene({ simulation }: { simulation: SimulationSnapshot }) {
  const center: [number, number] = [12.9716, 77.5946]; // Bangalore center

  return (
    <div className="map-scene">
      <div className="map-scene__header">
        <div>
          <p className="eyebrow">Bangalore Dispatch Simulation</p>
          <h1>Real-world movement and backend flow.</h1>
        </div>
        <div className="map-stats">
          <span>{simulation.drivers.length} cars roaming</span>
          <span>{formatClock(simulation.elapsedMs)} runtime</span>
        </div>
      </div>

      <div className="map-container-wrapper">
        <MapContainer
          center={center}
          zoom={12}
          scrollWheelZoom={true}
          className="map-leaflet"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapResizer />
          <CityRoads />
          <RouteOverlay drivers={simulation.drivers} />
          {simulation.riders
            .filter((rider) => rider.state !== "pending")
            .map((rider) => (
              <RiderMarker key={rider.id} rider={rider} />
            ))}
          {simulation.drivers.map((driver) => (
            <DriverMarker key={driver.id} driver={driver} />
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
