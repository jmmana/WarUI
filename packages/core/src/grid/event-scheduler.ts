export interface WarGridScheduledEvent {
  readonly id: string;
  readonly resource: string;
  readonly start: number;
  readonly end: number;
}

/** Finds conflicts for a resource and moves events, honouring availability and allowConflicts. */
export function createGridScheduler(
  events: WarGridScheduledEvent[],
  options: {
    availability?: Readonly<Record<string, readonly [number, number]>>;
    allowConflicts?: boolean;
    onConflict?: (a: string, b: string) => void;
  } = {},
) {
  const conflictsFor = (e: WarGridScheduledEvent) =>
    events.filter(
      (o) =>
        o.id !== e.id &&
        o.resource === e.resource &&
        o.start < e.end &&
        e.start < o.end,
    );
  return {
    conflictsFor,
    moveEvent(
      id: string,
      start: number,
      resource?: string,
    ): { ok: boolean; reason?: string } {
      const i = events.findIndex((e) => e.id === id);
      const e = events[i];
      if (!e) return { ok: false, reason: 'Unknown event' };
      const next = {
        ...e,
        start,
        end: start + (e.end - e.start),
        resource: resource ?? e.resource,
      };
      const window = options.availability?.[next.resource];
      if (window && (next.start < window[0] || next.end > window[1]))
        return { ok: false, reason: 'Outside availability' };
      const clash = events.filter(
        (o) =>
          o.id !== id &&
          o.resource === next.resource &&
          o.start < next.end &&
          next.start < o.end,
      );
      if (clash.length) {
        clash.forEach((c) => options.onConflict?.(id, c.id));
        if (!options.allowConflicts)
          return {
            ok: false,
            reason: `Conflicts with ${clash.map((c) => c.id).join(', ')}`,
          };
      }
      events[i] = next;
      return { ok: true };
    },
  };
}
