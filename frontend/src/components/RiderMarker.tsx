import { Marker, Tooltip } from "react-leaflet";
import L from "leaflet";
import { getNode } from "../data/cityGraph";
import type { RiderView } from "../lib/types";

export function RiderMarker({ rider }: { rider: RiderView }) {
  const pickup = getNode(rider.pickupNode);
  const drop = getNode(rider.dropNode);
  const hidden = rider.state === "completed";

  if (hidden) return null;

  const pickupIcon = L.divIcon({
    className: "rider-pickup-icon",
    html: `<div class="rider-pickup-inner"></div>`,
    iconSize: [12, 12],
    iconAnchor: [6, 6],
  });

  const dropIcon = L.divIcon({
    className: "rider-drop-icon",
    html: `<div class="rider-drop-inner"></div>`,
    iconSize: [12, 12],
    iconAnchor: [6, 6],
  });

  return (
    <>
      <Marker position={[pickup.latitude, pickup.longitude]} icon={pickupIcon}>
        <Tooltip direction="top" permanent opacity={0.9}>
          <span style={{ fontSize: "10px", fontWeight: "bold" }}>{rider.id} (P)</span>
        </Tooltip>
      </Marker>
      <Marker position={[drop.latitude, drop.longitude]} icon={dropIcon}>
        <Tooltip direction="top" opacity={0.9}>
          <span style={{ fontSize: "10px", fontWeight: "bold" }}>{rider.id} (D)</span>
        </Tooltip>
      </Marker>
    </>
  );
}
