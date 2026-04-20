import { Marker, Tooltip } from "react-leaflet";
import L from "leaflet";
import { formatStateLabel } from "../lib/time";
import type { SimulationDriver } from "../lib/types";

export function DriverMarker({ driver }: { driver: SimulationDriver }) {
  const driverNumber = driver.id.split("-")[1];
  const active =
    driver.state === "assigned" ||
    driver.state === "to_pickup" ||
    driver.state === "in_ride";

  const icon = L.divIcon({
    className: "custom-driver-icon",
    html: `<div class="driver-icon-inner ${active ? "driver-icon-inner--active" : ""} ${
      driver.state === "in_ride" ? "driver-icon-inner--in_ride" : ""
    }">D${driverNumber}</div>`,
    iconSize: [40, 24],
    iconAnchor: [20, 12],
  });

  return (
    <Marker position={[driver.lat, driver.lng]} icon={icon}>
      <Tooltip direction="top" offset={[0, -12]}>
        <span>
          {driver.id}: {formatStateLabel(driver.state)}
        </span>
      </Tooltip>
    </Marker>
  );
}
