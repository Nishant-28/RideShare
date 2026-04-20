import type { ServiceHealthSnapshot } from "../lib/types";

export async function getServiceHealth(
  baseUrl: string,
): Promise<Omit<ServiceHealthSnapshot, "service">> {
  const checkedAt = new Date().toISOString();

  try {
    const response = await fetch(`${baseUrl}/actuator/health`);

    if (!response.ok) {
      return {
        ok: false,
        status: "DOWN",
        checkedAt,
        description: `HTTP ${response.status}`,
      };
    }

    const payload = (await response.json()) as { status?: string };
    const status = payload.status ?? "UNKNOWN";
    return {
      ok: status === "UP",
      status,
      checkedAt,
      description: status === "UP" ? "Actuator reachable" : "Actuator reported a problem",
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Network request failed";
    return {
      ok: false,
      status: "DOWN",
      checkedAt,
      description: message,
    };
  }
}
