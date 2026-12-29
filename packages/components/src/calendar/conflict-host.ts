/** The conflict methods of a calendar, downloaded with the first use (CALE-A15-F01, F05, F06). */
import {
  getConflicts,
  getHeldEvents,
  getResourceLoad,
  syncConflictMarks,
  type CalendarDetectedConflict,
  type CalendarRuleData,
} from './conflict-layer.js';
import type { CalendarResourceLoad } from './conflicts.js';
import type { EventApi } from './events.js';
import type { CalendarRuleGuardHost } from './rule-types.js';

/** What a calendar holds, as the rules read it. */
function getHostData(host: CalendarRuleGuardHost, events: readonly EventApi[]): CalendarRuleData {
  const o = host.options();
  return { events, resources: host.resources(), scope: o.conflictDetection?.scope ?? 'resource', loadField: o.loadField };
}

/** `checkConflicts()` of a calendar. */
export function getCheckedConflicts(host: CalendarRuleGuardHost, range?: { start: Date; end: Date }): CalendarDetectedConflict[] {
  const events = range ? host.getEvents(range) : getHeldEvents(host.getEvents(null), host.getEvents());
  return getConflicts(getHostData(host, events));
}

/** `getResourceLoad()` of a calendar. */
export function getCheckedLoad(host: CalendarRuleGuardHost, resourceId: string, start: Date, end: Date): CalendarResourceLoad {
  return getResourceLoad(getHostData(host, host.getEvents({ start, end })), resourceId, start, end);
}

/** Marks what is drawn and emits what changed; returns the key of what was reported last. */
export function syncHostConflicts(host: CalendarRuleGuardHost, previousKey: string): string {
  const root = host.root();
  if (!root) return previousKey;
  const settings = { ...host.options(), shown: (event: EventApi) => host.getShown(event) };
  const found = syncConflictMarks(root, getHostData(host, host.getEvents()), settings, previousKey);
  if (!found) return previousKey;
  host.emit('conflictsdetected', { conflicts: found.conflicts } as never);
  for (const load of found.exceeded) host.emit('capacityexceeded', load as never);
  return found.key;
}
