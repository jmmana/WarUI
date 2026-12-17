import { DAY, type WarTimelineEvent } from './timeline-core.js';
import type { TimelineHost } from './timeline-host.js';
import type { WarTimeline } from './war-timeline.js';

/** Computes canUndo for WarTimeline. */
export function canUndo(host: TimelineHost): boolean {
  return host.past.length > 0;
}

/** Computes canRedo for WarTimeline. */
export function canRedo(host: TimelineHost): boolean {
  return host.future.length > 0;
}

/** Executes commit for WarTimeline. */
export function commit(host: TimelineHost, events: WarTimelineEvent[], reason: string, id: string) {
  host.past.push(host.events ?? []);
  if (host.past.length > host.historyLimit) host.past.shift();
  host.future = [];
  host.apply(events, reason, id);
}

/** Executes apply for WarTimeline. */
export function apply(host: TimelineHost, events: WarTimelineEvent[], reason: string, id: string) {
  host.events = events;
  host.rebuild();
  host.record('change', { reason, id, events });
  if (host.announceChanges) {
    const verb = (host.text as unknown as Record<string, string>)[
      reason === 'move'
        ? 'moved'
        : reason === 'add'
          ? 'added'
          : reason === 'remove'
            ? 'removed'
            : 'updated'
    ];
    host.announce(
      `${host.items_.find((i) => i.id === id)?.title ?? id} ${verb}`,
    );
  }
}

/** Executes record for WarTimeline. */
export function record(host: TimelineHost, type: string, detail: unknown): boolean {
  host.log_.push({ type, detail });
  if (host.log_.length > 200) host.log_.shift();
  host.emit('interaction', { type });
  return host.emit(type, detail, { cancelable: true });
}

/** Executes addEvent for WarTimeline. */
export function addEvent(host: TimelineHost, event: WarTimelineEvent): string {
  const id = event.id ?? `new-${Date.now()}-${(host.events ?? []).length}`;
  host.commit([...(host.events ?? []), { ...event, id }], 'add', id);
  return id;
}

/** Executes updateEvent for WarTimeline. */
export function updateEvent(host: TimelineHost, id: string, patch: Partial<WarTimelineEvent>): boolean {
  const index = host.indexOf(id);
  if (index < 0) return false;
  const next = [...host.events!];
  next[index] = { ...next[index], ...patch, id: id.split('~')[0] };
  host.commit(next, 'update', id);
  return true;
}

/** Executes removeEvent for WarTimeline. */
export function removeEvent(host: TimelineHost, id: string): boolean {
  const index = host.indexOf(id);
  if (index < 0) return false;
  host.commit(
    host.events!.filter((_, i) => i !== index),
    'remove',
    id,
  );
  if (host.value === id) host.value = '';
  return true;
}

/** Executes move for WarTimeline. */
export function move(host: TimelineHost, id: string, delta: number): boolean {
  const item = host.items_.find((i) => i.id === id);
  const index = host.indexOf(id);
  if (!item || index < 0) return false;
  const next = [...host.events!];
  const stamp = (t: number) => new Date(t).toISOString();
  next[index] = {
    ...next[index],
    id: id.split('~')[0],
    [host.dateField]: stamp(item.start + delta),
    ...(item.end !== undefined && !item.source.ongoing
      ? { end: stamp(item.end + delta) }
      : {}),
  };
  host.commit(next, 'move', id);
  return true;
}

/** Executes resize for WarTimeline. */
export function resize(host: TimelineHost, id: string, delta: number): boolean {
  const item = host.items_.find((i) => i.id === id);
  if (!item || item.end === undefined) return false;
  const end = Math.max(item.start + host.minDuration * DAY, item.end + delta);
  return host.updateEvent(id, { end: new Date(end).toISOString() });
}

/** Executes applyChanges for WarTimeline. */
export function applyChanges(host: TimelineHost, changes: { add?: WarTimelineEvent[]; update?: WarTimelineEvent[]; remove?: string[]; }): void {
  const updates = new Map((changes.update ?? []).map((e) => [e.id, e]));
  const removed = new Set(changes.remove ?? []);
  const next = (host.events ?? [])
    .filter((e) => !removed.has(String(e.id)))
    .map((e) => ({ ...e, ...updates.get(e.id) }))
    .concat(changes.add ?? []);
  host.apply(next, 'update', '');
}

/** Executes undo for WarTimeline. */
export function undo(host: TimelineHost): boolean {
  const previous = host.past.pop();
  if (!previous) return false;
  host.future.push(host.events ?? []);
  host.apply(previous, 'update', '');
  return true;
}

/** Executes redo for WarTimeline. */
export function redo(host: TimelineHost): boolean {
  const next = host.future.pop();
  if (!next) return false;
  host.past.push(host.events ?? []);
  host.apply(next, 'update', '');
  return true;
}
