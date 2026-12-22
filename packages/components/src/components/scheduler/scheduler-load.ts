import { loadFeature } from '../../base/features.js';
import type { SchedulerContext } from './scheduler-context.js';
import { getState } from './scheduler-state.js';
import type { WarScheduler } from './war-scheduler.js';

export type SchedulerFeatureName =
  'month' | 'agenda' | 'drag' | 'resources' | 'recurrence';

/** What must be loaded before this render can be drawn. */
export function getNeededFeatures(
  host: WarScheduler,
  ctx: SchedulerContext,
): SchedulerFeatureName[] {
  const names: SchedulerFeatureName[] = [];
  if (ctx.view === 'month' || ctx.view === 'agenda') names.push(ctx.view);
  if (ctx.view === 'day' && host.resources.length) names.push('resources');
  if (getState(host).data.events.some((event) => event.recurrence))
    names.push('recurrence');
  return names;
}

/** Loads a feature; a failure shows the retry message. */
export async function loadSchedulerFeature<T>(
  host: WarScheduler,
  name: SchedulerFeatureName,
): Promise<T | undefined> {
  const module = await loadFeature<T>(host, name);
  if (!module) {
    getState(host).hasFailed = true;
    host.requestUpdate();
  }
  return module;
}
