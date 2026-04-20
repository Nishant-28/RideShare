import { formatSimTime } from "../lib/time";
import type { TimelineEvent } from "../lib/types";

export function EventTimeline({ events }: { events: TimelineEvent[] }) {
  return (
    <div className="timeline">
      {events.map((event, index) => (
        <article
          key={event.id}
          className={`timeline-event timeline-event--${event.emphasis}`}
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <div className="timeline-event__meta">
            <span>{formatSimTime(event.atMs)}</span>
            <span>{event.service}</span>
            {event.inferred ? <span>inferred</span> : null}
          </div>
          <h3>{event.title}</h3>
          <p>{event.detail}</p>
        </article>
      ))}
    </div>
  );
}
