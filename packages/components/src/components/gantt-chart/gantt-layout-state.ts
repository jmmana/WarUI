/** The layout as data: given, taken back and, when asked, kept in storage. */
import type { ReactiveController } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { applyCollapse, applyExpand, getCollapsed } from './gantt-collapse.js';
import type { WarGanttLayoutState } from './gantt-layout-types.js';
import { getPaneMode } from './gantt-pane-mode.js';
import { getScrollState, setScrollState } from './gantt-scroll-api.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Milliseconds of quiet before a change is told and kept. */
const QUIET = 200;

/** The layout as plain data. */
export function getLayoutState(host: WarGanttChart): WarGanttLayoutState {
  return {
    version: 1,
    tableWidth: host.tableWidth,
    splitterPosition: host.splitterPosition,
    splitterUnit: host.splitterUnit,
    collapsedPane: getCollapsed(host),
    paneMode: getPaneMode(host),
    ...getScrollState(host),
  };
}

const NUMBERS = ['tableWidth', 'splitterPosition', 'top', 'left', 'gridLeft'];

/** Whether `state` is a layout this version wrote. */
function isLayoutState(state: unknown): state is WarGanttLayoutState {
  const data = state as Record<string, unknown> | null;
  if (data?.['version'] !== 1) return false;
  return NUMBERS.every((key) => {
    const value = data[key];
    return (
      value === undefined || (Number.isFinite(value) && +(value as number) >= 0)
    );
  });
}

/** Never moves the focus. */
export async function setLayoutState(
  host: WarGanttChart,
  state: WarGanttLayoutState,
): Promise<boolean> {
  if (!isLayoutState(state)) {
    devWarn('war-gantt-chart', 'The layout state is not one of version 1.');
    return false;
  }
  const { splitterUnit: unit, paneMode, collapsedPane } = state;
  if (unit === 'px' || unit === '%') host.splitterUnit = unit;
  host.splitterPosition = state.splitterPosition ?? host.splitterPosition;
  host.tableWidth = state.tableWidth ?? host.tableWidth;
  if (paneMode && paneMode !== getPaneMode(host))
    host.layout = { ...host.layout, paneMode };
  await host.updateComplete;
  if (collapsedPane) applyCollapse(host, collapsedPane);
  else if (collapsedPane === '') applyExpand(host);
  await host.updateComplete;
  await setScrollState(host, state);
  return true;
}

/** The storage key, only when keeping the layout was asked for. */
const getKey = (host: WarGanttChart) =>
  host.layout?.persistLayout ? host.layout.persistKey : undefined;

/** Applies what was kept; a blocked or broken storage changes nothing. */
async function applyKept(host: WarGanttChart, key: string): Promise<void> {
  try {
    const text = localStorage.getItem(key);
    if (text) await setLayoutState(host, JSON.parse(text) as never);
  } catch {
    devWarn('war-gantt-chart', 'The kept layout could not be read.');
  }
}

function applyKeeping(key: string, text: string): void {
  try {
    localStorage.setItem(key, text);
  } catch {
    // Private mode or a full storage: the layout is only not kept.
  }
}

/** Tells and keeps the layout after it stops changing. */
export function createStateController(host: WarGanttChart): ReactiveController {
  let seen: string | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let restored = '';
  let isRestoring = false;
  const tell = () => {
    const state = getLayoutState(host);
    const text = JSON.stringify(state);
    if (text === seen) return;
    seen = text;
    const key = getKey(host);
    if (key) applyKeeping(key, text);
    host.onLayoutStateChange?.({ state });
    host.emitEvent('layout-state-change', { state });
  };
  const wait = () => {
    if (isRestoring) return;
    clearTimeout(timer);
    timer = setTimeout(tell, QUIET);
  };
  return {
    hostConnected: () => host.renderRoot.addEventListener('scroll', wait, true),
    hostDisconnected: () => {
      host.renderRoot.removeEventListener('scroll', wait, true);
      clearTimeout(timer);
    },
    hostUpdated: () => {
      const key = getKey(host);
      if (key && key !== restored) {
        restored = key;
        isRestoring = true;
        clearTimeout(timer);
        void applyKept(host, key).then(() => {
          isRestoring = false;
          seen = JSON.stringify(getLayoutState(host));
        });
      }
      // The layout of the first drawing is where changes are counted from.
      if (seen === undefined) seen = JSON.stringify(getLayoutState(host));
      else wait();
    },
  };
}
