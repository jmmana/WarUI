import { wallToInstant } from '@warlockcode/warui-core/datetime/zone';
import { parseClock, toDayKey } from '@warlockcode/warui-core/scheduler/civil';
import { LiveRegionController } from '../../controllers/live-region.js';
import { RovingTabindexController } from '../../controllers/roving-tabindex.js';
import { emitEvent } from './scheduler-actions.js';
import type { SchedulerContext } from './scheduler-context.js';
import { SchedulerData } from './scheduler-data.js';
import { loadSchedulerFeature } from './scheduler-load.js';
import { getState, setSchedulerState } from './scheduler-state.js';
import { syncDetails } from './scheduler-toolbar.js';
import type { WarScheduler } from './war-scheduler.js';

/** Gives a new scheduler its data, announcer and event navigation. */
export function setUpScheduler(host: WarScheduler): void {
  setSchedulerState(host, {
    data: new SchedulerData(host),
    live: new LiveRegionController(host),
    roving: new RovingTabindexController(host, {
      items: () =>
        Array.from(
          host.renderRoot?.querySelectorAll<HTMLElement>('[data-key]') ?? [],
        ),
    }),
    cursor: { col: 0, row: 0 },
    hasFailed: false,
    isDetailsOpen: false,
    scrolled: '',
    rangeKey: '',
  });
}

/** Says which instants are shown, and asks the provider for them. */
function syncRange(host: WarScheduler, ctx: SchedulerContext): void {
  const state = getState(host);
  state.data.sync(ctx);
  const { start, end } = ctx.range;
  const key = `${ctx.view}|${toDayKey(start)}|${toDayKey(end)}|${ctx.zone}`;
  if (key === state.rangeKey) return;
  state.rangeKey = key;
  const iso = (wall: number) =>
    new Date(wallToInstant(wall, ctx.zone)).toISOString();
  emitEvent(
    host,
    'range-change',
    { view: ctx.view, start: iso(start), end: iso(end) },
    false,
  );
}

/** Scrolls a newly shown time grid to `scrollTime`. */
function syncScroll(host: WarScheduler, ctx: SchedulerContext): void {
  const state = getState(host);
  const scroller = host.renderRoot.querySelector<HTMLElement>('.scroller');
  const slots = scroller?.querySelector<HTMLElement>('.slots');
  if (!scroller || !slots?.offsetHeight) return;
  const key = `${ctx.view}|${host.scrollTime}`;
  if (state.scrolled === key) return;
  state.scrolled = key;
  const { minMinute, maxMinute } = ctx.rules;
  const at = parseClock(host.scrollTime, minMinute) - minMinute;
  const share = Math.max(0, at) / (maxMinute - minMinute);
  scroller.scrollTop = share * slots.offsetHeight;
}

/** What follows every render. */
export function syncScheduler(host: WarScheduler): void {
  const state = getState(host);
  const ctx = state.context!;
  syncRange(host, ctx);
  syncScroll(host, ctx);
  syncDetails(host);
  const focus = state.focusNext;
  const target = focus && host.renderRoot.querySelector<HTMLElement>(focus);
  if (target) {
    state.focusNext = undefined;
    target.focus();
  }
  state.roving.hostUpdated();
}

/** Loads moving and resizing once the calendar can be edited. */
export function loadEditing(host: WarScheduler): void {
  if (!host.readonly) void loadSchedulerFeature(host, 'drag');
}
