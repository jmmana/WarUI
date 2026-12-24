/** Links of tasks under a closed summary: moved, merged, hidden and counted. */
import type { GanttLink } from '@warlockcode/warui-core/gantt/graph';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { GanttFormat } from './gantt-format.js';
import { getGraph } from './gantt-graph.js';
import { setPartMessages } from './gantt-part-messages.js';
import { getRows } from './gantt-state.js';
import type { ShownLink, ShownRow } from './gantt-link-view.js';
import type { GanttView } from './gantt-view.js';
import type { WarGanttChart } from './war-gantt-chart.js';

setPartMessages();

/** The row a task shows on: its own, or that of the closed summary that holds it. */
export function getShownRow(
  view: GanttView,
  node: GanttNode,
): ShownRow | undefined {
  const { index } = getRows(view.host);
  let shown: GanttNode | undefined = node;
  while (shown && !index.has(shown)) shown = shown.parent;
  return shown && { node: shown, at: index.get(shown)! };
}

const isMoved = ({ link, from, to }: ShownLink): boolean =>
  from.node !== link.from || to.node !== link.to;

/** What `collapsedLinkMode` makes of the links that have their rows. */
export function applyCollapsedMode(
  host: WarGanttChart,
  shown: ShownLink[],
): ShownLink[] {
  const mode = host.collapsedLinkMode;
  if (mode === 'hide') return shown.filter((item) => !isMoved(item));
  if (mode !== 'merge') return shown;
  const pairs = new Map<string, ShownLink[]>();
  for (const item of shown) {
    const key = JSON.stringify([item.from.node.id, item.to.node.id]);
    const pair = pairs.get(key);
    if (pair) pair.push(item);
    else pairs.set(key, [item]);
  }
  return [...pairs.values()].flatMap((pair) => {
    if (pair.length < 2 || !pair.some(isMoved)) return pair;
    const merged = pair.map((item) => item.link);
    const [first] = pair;
    // Links of several kinds are drawn as one finish-to-start connector.
    const isSame = merged.every((link) => link.type === first!.link.type);
    const type = isSame ? first!.link.type : 'FS';
    return [{ ...first!, link: { ...first!.link, type }, merged }];
  });
}

/** The closed summaries that hold one end of a link and not the other. */
function getHolders(host: WarGanttChart, { from, to }: GanttLink): string[] {
  const getClosed = (node: GanttNode) => {
    const list: string[] = [];
    for (let p = node.parent; p; p = p.parent)
      if (host.collapsed.has(p.id)) list.push(p.id);
    return list;
  };
  const [first, last] = [getClosed(from), getClosed(to)];
  return [
    ...first.filter((id) => !last.includes(id) && id !== to.id),
    ...last.filter((id) => !first.includes(id) && id !== from.id),
  ];
}

interface Counts {
  graph: unknown;
  collapsed: ReadonlySet<string>;
  count: Map<string, number>;
}

const counts = new WeakMap<WarGanttChart, Counts>();

/** `3 dependencies on collapsed tasks`, for the row of a closed summary. */
export function formatHiddenNote(host: WarGanttChart, node: GanttNode): string {
  if (!node.children.length || !host.collapsed.has(node.id)) return '';
  const graph = getGraph(host);
  let known = counts.get(host);
  if (known?.graph !== graph || known.collapsed !== host.collapsed) {
    const count = new Map<string, number>();
    for (const link of graph.links)
      for (const id of getHolders(host, link))
        count.set(id, (count.get(id) ?? 0) + 1);
    known = { graph, collapsed: host.collapsed, count };
    counts.set(host, known);
  }
  const total = known.count.get(node.id);
  return total
    ? new GanttFormat(host.languageTag).text('HiddenLinks', { count: total })
    : '';
}

/** True when a link has no connector of its own because a summary is closed. */
export function isFolded(host: WarGanttChart, link: GanttLink): boolean {
  const { index } = getRows(host);
  const isOut = !index.has(link.from) || !index.has(link.to);
  if (!isOut) return false;
  if (host.collapsedLinkMode !== 'reroute') return true;
  const getRow = (node: GanttNode) => {
    let shown: GanttNode | undefined = node;
    while (shown && !index.has(shown)) shown = shown.parent;
    return shown;
  };
  return getRow(link.from) === getRow(link.to);
}
