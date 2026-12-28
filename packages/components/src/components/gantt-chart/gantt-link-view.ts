/** One connector as it is drawn: its line, its lag, or how many it stands for. */
import { getRowCentre } from './gantt-row-centre.js';
import { nothing, svg } from 'lit';
import { getDiagramPolylinePath } from '@warlockcode/warui-core/diagram/edges';
import type { Router } from './gantt-link-avoid.js';
import type { GanttLink } from '@warlockcode/warui-core/gantt/graph';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { formatLagText, renderLagLabel } from './gantt-link-label.js';
import { formatLink } from './gantt-link-format.js';
import { getMarkedLinks } from './gantt-link-issues.js';
import { getLinkId } from './gantt-link-id.js';
import { formatViolation } from './gantt-link-violations.js';
import { computeLinkRoute } from './gantt-link-route.js';
import { computePlace, type GanttView } from './gantt-view.js';
import type { WarGanttChart } from './war-gantt-chart.js';

export interface ShownRow {
  node: GanttNode;
  at: number;
}

export interface ShownLink {
  link: GanttLink;
  from: ShownRow;
  to: ShownRow;
  /** Every link this one connector stands for, when there are several. */
  merged?: GanttLink[];
}

/** True when a link is a step of the loop being shown. */
function isOnPath(host: WarGanttChart, link: GanttLink): boolean {
  const path = host.cyclePath ?? [];
  return path.some(
    (id, at) => id === link.from.id && path[at + 1] === link.to.id,
  );
}

/** Where a link leaves and ends, in the pixels of the timeline. */
function computeAnchors(view: GanttView, { link, from, to }: ShownLink) {
  const { draft } = view.host;
  const anchor = (row: ShownRow, side: string) => {
    const span = draft?.id === row.node.id ? draft : row.node;
    const { x, width } = computePlace(view, span.start, span.end);
    const pad = row.node.type === 'milestone' ? 8 : 0;
    return {
      x: side === 'S' ? x - pad : x + width + pad,
      y: getRowCentre(view.host, row.at),
    };
  };
  return [anchor(from, link.type[0]!), anchor(to, link.type[1]!)] as const;
}

/**
 * True when the connector reaches the dates on screen, with the margin that
 * the next scroll of 200 px needs.
 */
export function isAcross(view: GanttView, shown: ShownLink): boolean {
  const [a, b] = computeAnchors(view, shown);
  const { left, width } = view.host.viewport;
  // A curve or an elbow that goes back runs past its ends.
  const reach = Math.max(40, Math.abs(a.x - b.x) / 2);
  return (
    Math.max(a.x, b.x) + reach >= left - 200 &&
    Math.min(a.x, b.x) - reach <= left + width + 200
  );
}

/** `Design → Build (FS +2d)`, one line for each link of a merged connector. */
export function formatList(
  view: GanttView,
  links: readonly GanttLink[],
): string {
  return links
    .map(({ from, to, type, dependency }) => {
      const lag = Number(dependency.lag)
        ? ` ${formatLagText(view, dependency)}`
        : '';
      return `${from.task.name} → ${to.task.name} (${type}${lag})`;
    })
    .join('\n');
}

/** The number of links behind a merged connector, halfway along it. */
function renderBadge(
  view: GanttView,
  count: number,
  points: readonly { x: number; y: number }[],
) {
  if (!view.host.showMergedLinkCount) return nothing;
  const at = Math.floor((points.length - 1) / 2);
  const [a, b] = [points[at]!, points[at + 1]!];
  const [x, y] = [(a.x + b.x) / 2, (a.y + b.y) / 2];
  return svg`<g class="badge"><circle cx=${x} cy=${y} r="8"></circle
    ><text x=${x} y=${y}>${view.fmt.number(count)}</text></g>`;
}

/** What `linkClass` adds; one that throws adds nothing. */
function getOwnClasses(host: WarGanttChart, link: GanttLink): string[] {
  try {
    const own = host.linkClass?.(formatLink(link.dependency));
    return own ? [own].flat() : [];
  } catch (error) {
    reportError(error);
    return [];
  }
}

/** The classes of a connector. */
function formatClasses(view: GanttView, { link }: ShownLink, id: string) {
  const { host } = view;
  const critical = host.critical?.critical;
  const isCritical = critical?.has(link.from.id) && critical.has(link.to.id);
  const isSelected = host.linkSelection && host.selectedLinkId === id;
  const isLoop = 'isLoop' in link || isOnPath(host, link);
  const isIssue = getMarkedLinks(host).has(link.dependency);
  return [
    'link',
    `war-gantt-link--${link.type.toLowerCase()}`,
    isCritical && 'critical',
    isSelected && 'selected',
    (isLoop || isIssue) && 'cycle',
    isIssue && host.cycleLinkClass,
    ...getOwnClasses(host, link),
  ]
    .filter(Boolean)
    .join(' ');
}

/** A warning sign on a broken connector: its shape says it, not only colour. */
function renderWarning(
  text: string,
  points: readonly { x: number; y: number }[],
) {
  if (!text) return nothing;
  const at = Math.floor((points.length - 1) / 2);
  const [a, b] = [points[at]!, points[at + 1]!];
  const [x, y] = [(a.x + b.x) / 2, (a.y + b.y) / 2];
  return svg`<g class="warning" transform="translate(${x} ${y})"><title>${text}</title
    ><path d="M0 -7L7 6H-7Z"></path><path class="mark" d="M0 -2V2M0 3.5V4.5"></path></g>`;
}

/** The line of a connector, round the bars when asked and possible. */
export function computeShape(
  view: GanttView,
  shown: ShownLink,
  router: Router | undefined,
) {
  const { host } = view;
  const { link, from, to } = shown;
  const [a, b] = computeAnchors(view, shown);
  const route = computeLinkRoute(host, link.type, a, b);
  if (!router || host.linkRouting !== 'orthogonal') return route;
  const ends = {
    a,
    b,
    out: link.type[0] === 'F' ? (1 as const) : (-1 as const),
    into: link.type[1] === 'S' ? (-1 as const) : (1 as const),
    rows: [from.at, to.at] as const,
  };
  const points = router(view, ends);
  if (!points) return route;
  const path = getDiagramPolylinePath(points, host.linkCornerRadius);
  return { ...route, path, points };
}

/** One dependency, drawn and clickable; a merged one lists its links. */
export function renderLink(
  view: GanttView,
  shown: ShownLink,
  router: Router | undefined,
) {
  const { host } = view;
  const { link, merged } = shown;
  const { path, head, points } = computeShape(view, shown, router);
  const id = merged ? undefined : getLinkId(host, link.dependency);
  const broken = (merged ?? [link])
    .map((item) => formatViolation(host, item))
    .filter(Boolean)
    .join('\n');
  const extra = broken ? ` violation ${host.violationLinkClass ?? ''}` : '';
  const name = formatClasses(view, shown, id ?? '') + extra.trimEnd();
  const hit = merged
    ? svg`<path class="hit" d=${path}><title>${formatList(view, merged)}</title></path>`
    : host.linkSelection
      ? svg`<path class="hit" d=${path} data-link=${id!}></path>`
      : nothing;
  return svg`<g data-from=${shown.from.node.id} data-to=${shown.to.node.id}>${hit}<path class=${name} part=${name} d=${path} pathLength="1"
      data-id=${id ?? nothing} style=${link.dependency.style ?? nothing}></path>
    <polygon class="arrow war-gantt-link--${link.type.toLowerCase()}" points=${head}></polygon
    >${
      merged
        ? renderBadge(view, merged.length, points)
        : renderLagLabel(view, link.dependency, points)
    }${renderWarning(broken, points)}</g>`;
}
