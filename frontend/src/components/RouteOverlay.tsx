import { Polyline } from "react-leaflet";
import { cityGraph } from "../data/cityGraph";
import type { SimulationDriver } from "../lib/types";

export function RouteOverlay({ drivers }: { drivers: SimulationDriver[] }) {
  const activeDrivers = drivers.filter(
    (driver) =>
      (driver.state === "assigned" ||
        driver.state === "to_pickup" ||
        driver.state === "in_ride") &&
      driver.activeRoute.length > 0,
  );

  return (
    <>
      {activeDrivers.map((driver) => {
        const positions: [number, number][] = [
          [driver.lat, driver.lng],
          ...driver.activeRoute.map((nodeId) => {
            const node = cityGraph.nodes[nodeId];
            return [node.latitude, node.longitude] as [number, number];
          }),
        ];
        return (
          <Polyline
            key={driver.id}
            positions={positions}
            pathOptions={{
              color: "var(--accent)",
              weight: 3,
              dashArray: "5, 10",
              lineCap: "round",
            }}
          />
        );
      })}
    </>
  );
}
