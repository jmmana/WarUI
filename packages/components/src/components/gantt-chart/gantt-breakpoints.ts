/** `responsiveBreakpoints`: another layout while the chart is narrow. */
import type { ReactiveController } from 'lit';
import type { WarGanttPane, WarGanttPaneMode } from './gantt-a11y-types.js';
import { handleAnnounce } from './gantt-announce.js';
import { applyCollapse, applyExpand, getCollapsed } from './gantt-collapse.js';
import { GanttFormat } from './gantt-format.js';
import type { WarGanttBreakpoint } from './gantt-layout-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Pixels past a breakpoint before it is left, so it cannot flicker. */
const SLACK = 8;

/** The layout of the person, kept while a breakpoint has another. */
export interface Kept {
  choice: WarGanttPaneMode | undefined;
  /** What `layout.paneMode` said when `choice` was kept. */
  asked: WarGanttPaneMode | undefined;
  collapsed: WarGanttPane | '';
}

const keptLayouts = new WeakMap<WarGanttChart, Kept>();

/** The kept layout while a breakpoint applies; changing it is kept too. */
export const getKeptLayout = (host: WarGanttChart) => keptLayouts.get(host);

/** The kept pane mode, unless the app has asked for another since. */
export const getKeptChoice = (host: WarGanttChart, kept: Kept) =>
  kept.asked === host.layout?.paneMode ? kept.choice : undefined;

const getName = (breakpoint: WarGanttBreakpoint) =>
  breakpoint.name ?? String(breakpoint.width);

/** The narrowest breakpoint the width is under; `active` is left later. */
export function getBreakpoint(
  list: readonly WarGanttBreakpoint[],
  width: number,
  active: string,
): WarGanttBreakpoint | undefined {
  return [...list]
    .sort((a, b) => a.width - b.width)
    .find((item) => {
      const slack = getName(item) === active ? SLACK : 0;
      return width < item.width + slack;
    });
}

function applyMode(host: WarGanttChart, mode?: WarGanttPaneMode): void {
  host.paneChoice = mode;
  host.requestUpdate();
}

/** Does what the breakpoint asks for. */
function applyAction(
  host: WarGanttChart,
  { action }: WarGanttBreakpoint,
): void {
  if (action === 'collapseGrid') applyCollapse(host, 'grid');
  else if (action === 'collapseTimeline') applyCollapse(host, 'timeline');
  else if (action === 'grid' || action === 'timeline') applyMode(host, action);
}

/** Puts back the layout there was before the first breakpoint. */
function applyKeptLayout(host: WarGanttChart, kept: Kept): void {
  applyMode(host, getKeptChoice(host, kept));
  if (kept.collapsed === getCollapsed(host)) return;
  if (kept.collapsed) applyCollapse(host, kept.collapsed);
  else applyExpand(host);
}

/** Acts once for each crossing of a breakpoint. */
export function createBreakpointController(
  host: WarGanttChart,
): ReactiveController {
  let active = '';
  return {
    hostUpdated: () => {
      const list = host.layout?.responsiveBreakpoints ?? [];
      const { width } = host.viewport;
      if (!host.renderRoot.querySelector<HTMLElement>('.frame')?.clientWidth)
        return;
      const next = getBreakpoint(list, width, active);
      const name = next ? getName(next) : '';
      if (name === active) return;
      const previous = active;
      active = name;
      const kept = keptLayouts.get(host);
      if (kept) applyKeptLayout(host, kept);
      else
        keptLayouts.set(host, {
          choice: host.paneChoice,
          asked: host.layout?.paneMode,
          collapsed: getCollapsed(host),
        });
      if (next) applyAction(host, next);
      else keptLayouts.delete(host);
      const fmt = new GanttFormat(host.languageTag);
      handleAnnounce(host, fmt.text(next ? 'LayoutNarrow' : 'LayoutBack'));
      const detail = { previous, current: name };
      host.onBreakpointChange?.(detail);
      host.emitEvent('breakpoint-change', detail);
    },
  };
}
