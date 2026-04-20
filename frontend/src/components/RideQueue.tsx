import { formatClock, formatStateLabel } from "../lib/time";
import type { RiderView } from "../lib/types";

export function RideQueue({ riders }: { riders: RiderView[] }) {
  return (
    <div className="ride-queue">
      {riders.map((rider) => (
        <article key={rider.id} className="ride-card">
          <div className="ride-card__row">
            <div>
              <p className="ride-card__label">{rider.id}</p>
              <h3>
                {rider.pickupNode} <span>to</span> {rider.dropNode}
              </h3>
            </div>
            <span className={`status-chip status-chip--${rider.state}`}>
              {formatStateLabel(rider.state)}
            </span>
          </div>
          <div className="ride-card__meta">
            <span>Scheduled {formatClock(rider.requestAtMs)}</span>
            <span>{rider.rideId ? `Ride ${rider.rideId}` : "Awaiting request"}</span>
            <span>
              {rider.driverId ? `Driver ${rider.driverId}` : "No driver attached yet"}
            </span>
            <span>
              {rider.backendStatus ? `Backend ${rider.backendStatus}` : "No backend state"}
            </span>
          </div>
          {rider.lastError ? (
            <p className="ride-card__error">{rider.lastError}</p>
          ) : null}
        </article>
      ))}
    </div>
  );
}
