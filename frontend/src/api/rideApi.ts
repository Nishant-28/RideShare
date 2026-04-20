import { config } from "../lib/config";
import type { RideRequestPayload, RideResponse } from "../lib/types";

export async function requestRide(
  payload: RideRequestPayload,
): Promise<RideResponse> {
  return jsonFetch<RideResponse>(`${config.rideApiBase}/api/v1/rides/request`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getRide(rideId: string): Promise<RideResponse> {
  return jsonFetch<RideResponse>(`${config.rideApiBase}/api/v1/rides/${rideId}`);
}

export async function startRide(rideId: string): Promise<RideResponse> {
  return jsonFetch<RideResponse>(
    `${config.rideApiBase}/api/v1/rides/${rideId}/start`,
    {
      method: "PUT",
    },
  );
}

export async function completeRide(rideId: string): Promise<RideResponse> {
  return jsonFetch<RideResponse>(
    `${config.rideApiBase}/api/v1/rides/${rideId}/complete`,
    {
      method: "PUT",
    },
  );
}

async function jsonFetch<T>(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(input, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}
