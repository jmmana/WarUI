import type { WarAlert } from './war-alert.js';
import { getAlertHost } from './alert-host.js';

/** Alerts waiting in each named queue. */
export const queues = new Map<string, Set<WarAlert>>();

/** Alerts that were dismissed, most recent last. */
export const dismissedHistory: WarAlert[] = [];

/** How many dismissed alerts the history keeps. */
export const alertHistory = { limit: 10 };

/** Marks which alerts of a queue wait their turn, highest priority first. */
export function refreshAlertQueue(name: string): void {
  const set = queues.get(name);
  if (!set) return;
  const live = [...set].filter((alert) => alert.open);
  live.sort((a, b) => b.queuePriority - a.queuePriority);
  live.forEach((alert, index) => {
    getAlertHost(alert).waiting = index > 0;
  });
  for (const alert of set) if (!alert.open) getAlertHost(alert).waiting = false;
}
