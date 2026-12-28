/** The layout as data: given, taken back and, when asked, kept in storage. */
import type { ReactiveController } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { getKeptChoice, getKeptLayout } from './gantt-breakpoints.js';
import { applyCollapse, applyExpand, getCollapsed } from './gantt-collapse.js';
import type { WarGanttPane, WarGanttPaneMode } from './gantt-a11y-types.js';
import type { WarGanttLayoutState } from './gantt-layout-types.js';
import { getChosenMode, getPaneMode } from './gantt-pane-mode.js';
import { getScrollState, setScrollState } from './gantt-scroll-api.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Milliseconds of quiet before a change is told and kept. */
const QUIET = 200;

/** The layout as plain data: the person's, also under a breakpoint. */
export function getLayoutState(host: WarGanttChart): WarGanttLayoutState {
  const kept = getKeptLayout(host);
  return {
    version: 1,
    tableWidth: host.tableWidth,
    splitterPosition: host.splitterPosition,
    splitterUnit: host.splitterUnit,
    collapsedPane: kept ? kept.collapsed : getCollapsed(host),
    paneMode: kept
      ? getChosenMode(host, getKeptChoice(host, kept))
      : getPaneMode(host),
    ...getScrollState(host),
  };
}

const NUMBERS = ['tableWidth', 'splitterPosition', 'top', 'left', 'gridLeft'];

const VALUES: Record<string, readonly unknown[]> = {
  splitterUnit: ['px', '%'],
  paneMode: ['split', 'grid', 'timeline'],
  collapsedPane: ['', 'grid', 'timeline'],
};

/** Whether `state` is a layout this version wrote. */
function isLayoutState(state: unknown): state is WarGanttLayoutState {
  const data = state as Record<string, unknown> | null;
  if (data?.['version'] !== 1) return false;
  const isNumber = (value: unknown) =>
    Number.isFinite(value) && +(value as number) >= 0;
  return (
    NUMBERS.every((key) => data[key] === undefined || isNumber(data[key])) &&
    Object.entries(VALUES).every(
      ([key, list]) => data[key] === undefined || list.includes(data[key]),
    )
  );
}

/** Takes a pane mode without writing the app's `layout`. */
function applyStateMode(
  host: WarGanttChart,
  mode: WarGanttPaneMode,
  isRestore: boolean,
): void {
  const kept = getKeptLayout(host);
  if (kept) {
    kept.choice = mode;
    kept.asked = host.layout?.paneMode;
    if (isRestore) return;
  }
  if (mode === getPaneMode(host)) return;
  host.paneChoice = mode;
  host.requestUpdate();
}

/** Closes or opens a pane; restored under a breakpoint, only later. */
function applyStatePane(
  host: WarGanttChart,
  pane: WarGanttPane | '',
  isRestore: boolean,
): void {
  const kept = getKeptLayout(host);
  if (kept) {
    kept.collapsed = pane;
    if (isRestore) return;
  }
  if (pane) applyCollapse(host, pane);
  else applyExpand(host);
}

/** Never moves the focus. */
export async function setLayoutState(
  host: WarGanttChart,
  state: WarGanttLayoutState,
  isRestore = false,
): Promise<boolean> {
  if (!isLayoutState(state)) {
    devWarn(
      'war-gantt-chart',
      'The layout state has an unknown version or value: nothing applied.',
    );
    return false;
  }
  const { splitterUnit: unit, paneMode, collapsedPane } = state;
  if (unit) host.splitterUnit = unit;
  host.splitterPosition = state.splitterPosition ?? host.splitterPosition;
  host.tableWidth = state.tableWidth ?? host.tableWidth;
  if (paneMode) applyStateMode(host, paneMode, isRestore);
  await host.updateComplete;
  if (collapsedPane !== undefined)
    applyStatePane(host, collapsedPane, isRestore);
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
    if (text) await setLayoutState(host, JSON.parse(text) as never, true);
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
        // Without rows there is nothing to scroll to yet: wait for them.
        if (!host.tasks?.length) return;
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
