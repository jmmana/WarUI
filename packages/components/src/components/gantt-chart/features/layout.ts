/** Narrow layouts, text that grows and the full text of cut cells. */
import type { ReactiveController } from 'lit';
import type {
  WarGanttLayoutMode,
  WarGanttLayoutModeDetail,
} from '../gantt-a11y-types.js';
import { focusCell } from '../gantt-focus.js';
import { GanttFormat } from '../gantt-format.js';
import { createTooltip } from '../gantt-tooltip.js';
import { setViewMessages } from '../gantt-view-messages.js';
import { computePanes, NARROW_WIDTH } from '../gantt-viewport.js';
import type { WarGanttChart } from '../war-gantt-chart.js';
import { handleAnnounce } from '../gantt-announce.js';

export { layoutStyles as styles } from '../gantt-layout-styles.js';

setViewMessages();

const MESSAGES = {
  split: 'LayoutSplit',
  stacked: 'LayoutStacked',
  'timeline-only': 'LayoutTimeline',
} as const;

/** True when `layout` is empty or has the narrow options. */
function isReflowAsked({ layout }: WarGanttChart): boolean {
  if (!layout) return false;
  return (
    !Object.keys(layout).length ||
    'responsiveBreakpoint' in layout ||
    'narrowMode' in layout
  );
}

/** The layout `layout` asks for at the current width. */
export function getMode(host: WarGanttChart): WarGanttLayoutMode | undefined {
  if (!isReflowAsked(host)) return undefined;
  const { responsiveBreakpoint = NARROW_WIDTH, narrowMode } = host.layout!;
  if (host.viewport.width >= responsiveBreakpoint) return 'split';
  return narrowMode === 'timeline-only' ? 'timeline-only' : 'stacked';
}

/** The focused task and column, if focus is on a cell. */
function getFocus(host: WarGanttChart) {
  const cell = host.shadowRoot?.activeElement as HTMLElement | null;
  const id = cell?.closest<HTMLElement>('.row')?.dataset['id'];
  if (!cell || !id) return undefined;
  const column = Number(cell.dataset['col']);
  return { id, column, isLane: cell.classList.contains('lane') };
}

/** Puts focus back on the same task after the panes changed. */
function applyFocus(
  host: WarGanttChart,
  focus: NonNullable<ReturnType<typeof getFocus>>,
): void {
  const { showTable, showLane, columns } = computePanes(host);
  const lane = showTable ? columns.length : 0;
  const isLane = !showTable || (showLane && focus.isLane);
  const column = isLane ? lane : Math.min(focus.column, columns.length - 1);
  focusCell(host, focus.id, column);
}

/** Says and fires a change of layout. */
function emitMode(host: WarGanttChart, mode: WarGanttLayoutMode): void {
  const detail: WarGanttLayoutModeDetail = { mode };
  const fmt = new GanttFormat(host.languageTag);
  handleAnnounce(host, fmt.text(MESSAGES[mode]));
  host.onLayoutModeChange?.(detail);
  host.emitEvent('layout-mode-change', detail);
}

/** Rows as tall as a line of text needs. */
function applyRowHeight(host: WarGanttChart, probe: HTMLElement): void {
  const line = isReflowing(host) ? probe.offsetHeight : 0;
  const needed = line ? line + 10 : 0;
  if (needed === host.textRowHeight) return;
  host.textRowHeight = needed;
  host.requestUpdate();
}

/** Ticks too narrow for their words show them on hover. */
function applyTickTitles(host: WarGanttChart): void {
  for (const tick of host.renderRoot.querySelectorAll<HTMLElement>('.tick')) {
    const text = tick.firstElementChild as HTMLElement;
    const isCut = isReflowing(host) && text.offsetWidth > tick.clientWidth;
    tick.title = isCut ? (text.textContent ?? '') : '';
  }
}

/** True when an option asks the chart to reflow. */
const isReflowing = (host: WarGanttChart): boolean =>
  isReflowAsked(host) || !!host.a11y?.textSpacingSafe;

/** Follows the width and the text size. */
export function createController(host: WarGanttChart): ReactiveController {
  const tooltip = createTooltip(host);
  const probe = host.ownerDocument.createElement('span');
  probe.className = 'probe';
  probe.setAttribute('aria-hidden', 'true');
  let observer: ResizeObserver | undefined;
  let shown: WarGanttLayoutMode = 'split';
  let focus: ReturnType<typeof getFocus>;
  return {
    hostConnected() {
      tooltip.start();
      host.renderRoot.append(probe);
      if (typeof ResizeObserver !== 'function') return;
      observer = new ResizeObserver(() =>
        requestAnimationFrame(() => applyRowHeight(host, probe)),
      );
      observer.observe(probe);
    },
    hostDisconnected() {
      tooltip.stop();
      observer?.disconnect();
      probe.remove();
    },
    hostUpdate() {
      const mode = getMode(host) ?? 'split';
      focus = mode === shown ? undefined : getFocus(host);
    },
    hostUpdated() {
      const mode = getMode(host) ?? 'split';
      const isOn = isReflowing(host);
      host.renderRoot.querySelector('.root')?.classList.toggle('reflow', isOn);
      host.toggleAttribute('data-layout', isOn);
      applyRowHeight(host, probe);
      applyTickTitles(host);
      if (mode === shown) return;
      shown = mode;
      if (focus) applyFocus(host, focus);
      emitMode(host, mode);
    },
  };
}
