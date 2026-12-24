/** The `war-critical-path-change` event (arrives with the analysis). */
import { getCriticalOptions, getCriticalTask } from './gantt-critical.js';
import { getData } from './gantt-state.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** What each chart last reported, and the analysis it came from. */
const states = new WeakMap<WarGanttChart, { key: string; path: unknown }>();

/** Fires `war-critical-path-change` when the analysis or its result changes. */
export function emitCriticalChange(host: WarGanttChart): void {
  const { enabled } = getCriticalOptions(host);
  const found = host.critical;
  let seen = states.get(host);
  if (!seen) states.set(host, (seen = { key: 'off', path: undefined }));
  if (enabled && (!found || found === seen.path)) return;
  seen.path = found;
  const ids = found
    ? getData(host)
        .model.nodes.map((node) => node.id)
        .filter((id) => found.critical.has(id))
    : [];
  const key = found ? JSON.stringify(ids) : 'off';
  if (key === seen.key) return;
  seen.key = key;
  const tasks = getData(host).model.nodes.map((node) =>
    getCriticalTask(host, node.id)!,
  );
  host.emitEvent('critical-path-change', { ids, tasks });
}
