/** One height for both headers, one to four time rows and grouped columns. */
import { html, render, type ReactiveController } from 'lit';
import { GanttFormat } from './gantt-format.js';
import { getFrozenWidths } from './gantt-frozen.js';
import { renderTier } from './gantt-header.js';
import { getClosestLevel, type GanttTierUnit } from './gantt-levels.js';
import { createView } from './gantt-render.js';
import type { GanttView } from './gantt-view.js';
import { computePanes } from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const COARSE: GanttTierUnit[] = ['month', 'quarter', 'year'];
const ORDER: GanttTierUnit[] = ['hour', '6h', 'day', 'week', ...COARSE];

/** Time rows asked for, from one to four; two without the option. */
const getTierCount = (host: WarGanttChart) => {
  const asked = Math.round(host.layout?.timelineHeaderTiers ?? 2);
  return Number.isFinite(asked) ? Math.min(4, Math.max(1, asked)) : 2;
};

/**
 * The units of the time rows, coarsest first: longer periods are added above
 * and, when there are none left, the next shorter one below, one at a time.
 */
export function getTierUnits(
  upper: GanttTierUnit,
  lower: GanttTierUnit,
  count: number,
): GanttTierUnit[] {
  if (count < 2) return [lower];
  const list = [upper, lower];
  for (const unit of COARSE) {
    const isLonger = ORDER.indexOf(unit) > ORDER.indexOf(list[0]!);
    if (list.length < count && isLonger) list.unshift(unit);
  }
  while (list.length < count) {
    const next = ORDER[ORDER.indexOf(list.at(-1)!) - 1];
    if (!next) break;
    list.push(next);
  }
  return list;
}

/** The time rows of `timelineHeaderTiers`. */
function renderTiers(view: GanttView) {
  const { host } = view;
  const { upper, lower } = getClosestLevel(host.scale, host.zoom);
  const units = getTierUnits(upper, lower, getTierCount(host));
  return units.map((unit, at) =>
    renderTier(view, unit, at < units.length - 1 ? 'upper' : 'lower'),
  );
}

/** Whether the table header has a row of group names. */
const hasGroups = (host: WarGanttChart) =>
  host.layout?.gridHeaderRows === 2 &&
  host.columns.some((column) => column.group);

interface Group {
  name: string;
  width: number;
  /** Pixels before it, where it stays when frozen. */
  start: number;
  isFrozen: boolean;
}

/** The group names over the columns that share one, side by side. */
function renderGroups(host: WarGanttChart) {
  const frozen = getFrozenWidths(host).length;
  const groups: Group[] = [];
  let start = 0;
  computePanes(host).columns.forEach((column, at) => {
    const name = column.group ?? '';
    const width = column.width ?? 120;
    const last = groups.at(-1);
    // A group is cut where the frozen columns end.
    if (last && last.name === name && at !== frozen) last.width += width;
    else groups.push({ name, width, start, isFrozen: at < frozen });
    start += width;
  });
  return groups.map(
    (group) =>
      html`<span
        class=${group.isFrozen ? 'frozen' : ''}
        style="width:${group.width}px;inset-inline-start:${group.start}px"
        >${group.name}</span
      >`,
  );
}

/**
 * The box of this code at the end of an element of the chart, made when
 * `isWanted` and taken away when not.
 */
function getBox(
  host: WarGanttChart,
  parent: string,
  name: string,
  isWanted: boolean,
): HTMLElement | undefined {
  const inside = host.renderRoot.querySelector(parent);
  let box = inside?.querySelector<HTMLElement>(`:scope > .${name}`);
  if (!isWanted) box?.remove();
  else if (inside && !box) {
    box = document.createElement('div');
    box.className = name;
    // Only for the eye: each column and the timeline have their own names.
    box.setAttribute('aria-hidden', 'true');
    inside.append(box);
  }
  return isWanted ? (box ?? undefined) : undefined;
}

/** Draws the time rows asked for and the group names in their boxes. */
function renderBoxes(host: WarGanttChart): void {
  const hasTiers = !!host.layout?.timelineHeaderTiers;
  const tiers = getBox(host, '.timeline-pane .scale', 'tiers', hasTiers);
  if (tiers) {
    const view = createView(host, new GanttFormat(host.languageTag));
    render(renderTiers(view), tiers);
  }
  const groups = getBox(host, '.grid-pane .head', 'groups', hasGroups(host));
  if (groups) render(renderGroups(host), groups);
}

/** The height of both headers as CSS; empty keeps the default. */
function getHeadSize(host: WarGanttChart): string {
  const { headerHeight, timelineHeaderTiers } = host.layout ?? {};
  if (headerHeight && headerHeight > 0) return `${headerHeight}px`;
  const hasTwoRows = hasGroups(host);
  if (!timelineHeaderTiers && !hasTwoRows) return '';
  const rows = Math.max(getTierCount(host), hasTwoRows ? 2 : 1);
  const tier =
    'var(--war-gantt-header-tier-height, var(--tier-density, max(24px, 2em)))';
  return `calc(${rows} * ${tier})`;
}

/** Keeps the measured header, so the rows behind it are not counted. */
function applyHeadHeight(host: WarGanttChart): void {
  const head = host.renderRoot.querySelector<HTMLElement>('.head');
  const height = head?.offsetHeight || undefined;
  if (height === host.headHeight) return;
  host.headHeight = height;
  host.requestUpdate();
}

/** Tells the measured heights of the headers when they change. */
function createHeadReporter(host: WarGanttChart) {
  let seen = '';
  return () => {
    if (!host.onHeaderLayout) return;
    const [grid, lane] = ['.grid-pane .head', '.timeline-pane .head'].map(
      (selector) =>
        host.renderRoot.querySelector<HTMLElement>(selector)?.offsetHeight,
    );
    const height = lane ?? grid;
    const asked = host.renderRoot.querySelectorAll('.tiers .tier').length;
    const tiers = asked || host.renderRoot.querySelectorAll('.tier').length;
    const key = `${grid} ${lane} ${tiers}`;
    if (height === undefined || key === seen) return;
    seen = key;
    host.onHeaderLayout({
      height,
      gridHeight: grid ?? 0,
      timelineHeight: lane ?? 0,
      tiers,
    });
  };
}

/** Sizes both headers after each drawing, before the browser paints. */
export function createHeaderController(
  host: WarGanttChart,
): ReactiveController {
  const report = createHeadReporter(host);
  return {
    hostUpdated: () => {
      const size = getHeadSize(host);
      if (size) host.style.setProperty('--head', size);
      else host.style.removeProperty('--head');
      const isAsked = !!host.layout?.timelineHeaderTiers;
      if (isAsked) host.style.setProperty('--tiers', `${getTierCount(host)}`);
      host.toggleAttribute('data-tiers', isAsked);
      host.toggleAttribute('data-groups', hasGroups(host));
      renderBoxes(host);
      applyHeadHeight(host);
      report();
    },
  };
}
