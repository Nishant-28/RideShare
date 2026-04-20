import type { ServiceHealthSnapshot } from "../lib/types";

export function HealthStrip({
  health,
}: {
  health: ServiceHealthSnapshot[];
}) {
  return (
    <div className="health-strip">
      {health.map((entry) => (
        <article key={entry.service} className="health-pill">
          <div className={`health-dot health-dot--${entry.ok ? "up" : "down"}`} />
          <div>
            <p className="health-pill__name">{entry.service}</p>
            <p className="health-pill__status">{entry.status}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
