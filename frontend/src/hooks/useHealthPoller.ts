import { useEffect, useState } from "react";
import { getServiceHealth } from "../api/healthApi";
import { config, serviceRegistry } from "../lib/config";
import type { ServiceHealthSnapshot } from "../lib/types";

function initialHealth(): ServiceHealthSnapshot[] {
  return serviceRegistry.map((service) => ({
    service: service.service,
    ok: false,
    status: "CHECKING",
    checkedAt: new Date(0).toISOString(),
    description: "Awaiting first poll",
  }));
}

export function useHealthPoller(): ServiceHealthSnapshot[] {
  const [health, setHealth] = useState<ServiceHealthSnapshot[]>(initialHealth);

  useEffect(() => {
    let cancelled = false;

    const poll = async () => {
      const next = await Promise.all(
        serviceRegistry.map(async (entry) => ({
          service: entry.service,
          ...(await getServiceHealth(entry.baseUrl)),
        })),
      );

      if (!cancelled) {
        setHealth(next);
      }
    };

    void poll();
    const intervalId = window.setInterval(poll, config.healthPollIntervalMs);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, []);

  return health;
}
