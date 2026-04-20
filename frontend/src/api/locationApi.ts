import { config } from "../lib/config";
import type {
  DriverLocationPayload,
  NearByDriverResponse,
} from "../lib/types";

export async function updateDriverLocation(
  payload: DriverLocationPayload,
): Promise<void> {
  const response = await fetch(
    `${config.locationApiBase}/api/v1/locations/drivers/update`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Location update failed with ${response.status}`);
  }
}

export async function getNearbyDrivers({
  latitude,
  longitude,
  radius,
}: {
  latitude: number;
  longitude: number;
  radius: number;
}): Promise<NearByDriverResponse[]> {
  const query = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    radius: radius.toString(),
  });

  const response = await fetch(
    `${config.locationApiBase}/api/v1/locations/drivers/nearby?${query.toString()}`,
  );

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Nearby lookup failed with ${response.status}`);
  }

  return (await response.json()) as NearByDriverResponse[];
}
