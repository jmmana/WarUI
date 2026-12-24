/** What the chart announces and sets after each picture: once, or on change. */
import { computeVisibleRange } from './gantt-scroll.js';
import { loadNeeded } from './gantt-updates.js';
import type { WarGanttChart } from './war-gantt-chart.js';

interface Seen {
  isReady: boolean;
  isRtl: boolean | undefined;
  wasScheduling: boolean;
  range: string;
}

const states = new WeakMap<WarGanttChart, Seen>();

function getSeen(host: WarGanttChart): Seen {
  let seen = states.get(host);
  if (!seen) {
    seen = {
      isReady: false,
      isRtl: undefined,
      wasScheduling: false,
      range: '',
    };
    states.set(host, seen);
  }
  return seen;
}

/** True when `scheduling.enabled`, or `autoSchedule` without options, is on. */
export const isScheduling = (host: WarGanttChart): boolean =>
  host.scheduling?.enabled ?? host.autoSchedule;

/** Puts the writing direction on the root and reports a change of it. */
export function applyDirection(host: WarGanttChart): void {
  const root = host.renderRoot.querySelector('.root');
  // Without a document, as on the server, there is nothing to set.
  if (!root || !host.ownerDocument?.defaultView) return;
  const direction = (host as unknown as { direction: 'ltr' | 'rtl' }).direction;
  root.setAttribute('dir', direction);
  const seen = getSeen(host);
  const isRtl = direction === 'rtl';
  const isChange = seen.isRtl !== undefined && seen.isRtl !== isRtl;
  seen.isRtl = isRtl;
  if (isChange) host.emitEvent('direction-change', { direction });
}

/** Recalculates once each time scheduling is switched on. */
export function applyScheduling(host: WarGanttChart): void {
  const seen = getSeen(host);
  const isOn = isScheduling(host);
  // A chart that starts with scheduling on waits for its tasks.
  if (isOn && !seen.wasScheduling && !host.tasks?.length && !seen.isReady)
    return;
  if (isOn && !seen.wasScheduling) void host.recalculate();
  seen.wasScheduling = isOn;
}

/** Reports the rows on screen when a scroll changes them. */
export function emitVisibleRange(host: WarGanttChart): void {
  const range = computeVisibleRange(host);
  const key = `${range.startIndex}-${range.endIndex}`;
  const seen = getSeen(host);
  const isChange = seen.range !== '' && seen.range !== key;
  seen.range = key;
  if (!isChange) return;
  host.onVisibleRangeChange?.(range);
  host.emitEvent('visible-range-change', range);
}

/** Remembers the rows of the first picture, without reporting them. */
export function syncVisibleRange(host: WarGanttChart): void {
  const seen = getSeen(host);
  if (seen.range) return;
  const { startIndex, endIndex } = computeVisibleRange(host);
  seen.range = `${startIndex}-${endIndex}`;
}

/** Calls `onReady` and fires `war-ready` after the first complete picture. */
export async function emitReady(host: WarGanttChart): Promise<void> {
  await Promise.all(loadNeeded(host));
  while (!(await host.updateComplete));
  await host.updateComplete;
  const seen = getSeen(host);
  if (seen.isReady || host.hasFailed || !host.isConnected) return;
  seen.isReady = true;
  host.onReady?.();
  host.emitEvent('ready', undefined);
}
