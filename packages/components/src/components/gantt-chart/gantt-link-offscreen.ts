/** Buttons at the edge for the links that leave the rows on screen. */
import { getRowAt } from './gantt-row-geometry.js';
import { GanttFormat } from './gantt-format.js';
import { focusCell } from './gantt-focus.js';
import { getGraph } from './gantt-graph.js';
import { getLinkId } from './gantt-link-id.js';
import { setPartMessages } from './gantt-part-messages.js';
import { getTimeline } from './gantt-scroll.js';
import { getData, getRows } from './gantt-state.js';
import { computePanes } from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';

setPartMessages();

/** The most buttons at one edge: more would only cover each other. */
const LIMIT = 12;

/** `scrollToLinkEndpoint()`: the task at one end of a link, focused. */
export function applyEndpointScroll(
  host: WarGanttChart,
  id: string,
  end: 'source' | 'target',
): boolean {
  const link = host.dependencies.find((item) => getLinkId(host, item) === id);
  const task = link && String(end === 'source' ? link.from : link.to);
  if (task === undefined || !getData(host).model.byId.has(task)) return false;
  void host.scrollToTask(task);
  void host.updateComplete.then(() => {
    const column = computePanes(host).showTable
      ? computePanes(host).columns.length
      : 0;
    focusCell(host, task, column);
  });
  return true;
}

interface Exit {
  id: string;
  end: 'source' | 'target';
  task: string;
  name: string;
  row: number;
  /** Where the bar on screen is, to stand under or over it. */
  near: string;
}

/** The far ends that the rows from `first` to `last` do not show. */
function getExits(
  host: WarGanttChart,
  first: number,
  last: number,
): { above: Exit[]; below: Exit[] } {
  const { index } = getRows(host);
  const above = new Map<string, Exit>();
  const below = new Map<string, Exit>();
  for (const { from, to, dependency } of getGraph(host).links) {
    const [a, b] = [index.get(from), index.get(to)];
    if (a === undefined || b === undefined) continue;
    const isFromShown = a >= first && a <= last;
    if (isFromShown === (b >= first && b <= last)) continue;
    const far = isFromShown ? { node: to, row: b } : { node: from, row: a };
    (far.row < first ? above : below).set(far.node.id, {
      id: getLinkId(host, dependency),
      end: isFromShown ? 'target' : 'source',
      task: far.node.id,
      name: far.node.task.name,
      // The number the predecessors text gives it, not its place on screen.
      row: getData(host).model.nodes.indexOf(far.node) + 1,
      near: (isFromShown ? from : to).id,
    });
  }
  return {
    above: [...above.values()].slice(0, LIMIT),
    below: [...below.values()].slice(0, LIMIT),
  };
}

/** One button, placed beside the bar the link comes from. */
function renderExit(
  host: WarGanttChart,
  exit: Exit,
  edge: { top: number; box: DOMRect; used: Map<number, number> },
): HTMLButtonElement {
  const { top, box, used } = edge;
  const bar = host.renderRoot.querySelector(
    `.bar[data-id="${CSS.escape(exit.near)}"]`,
  );
  const at = bar ? bar.getBoundingClientRect().left - box.left : 0;
  const slot = Math.max(0, Math.round(at / 28));
  const taken = used.get(slot) ?? 0;
  used.set(slot, taken + 1);
  const button = host.ownerDocument.createElement('button');
  button.type = 'button';
  button.className = 'link-exit';
  const fmt = new GanttFormat(host.languageTag);
  const key = exit.end === 'source' ? 'GoToPredecessor' : 'GoToSuccessor';
  button.setAttribute(
    'aria-label',
    fmt.text(key, { name: exit.name, row: exit.row }),
  );
  button.title = button.getAttribute('aria-label')!;
  button.textContent = exit.end === 'source' ? '←' : '→';
  button.style.left = `${box.left + (slot + taken) * 28}px`;
  button.style.top = `${top}px`;
  button.addEventListener('click', () =>
    applyEndpointScroll(host, exit.id, exit.end),
  );
  return button;
}

/** The buttons drawn for the scroll position of now. */
function renderExits(host: WarGanttChart, layer: HTMLElement): void {
  const timeline = getTimeline(host);
  const frame = host.renderRoot.querySelector<HTMLElement>('.frame');
  const head = host.renderRoot.querySelector<HTMLElement>(
    '.timeline-pane .head',
  );
  if (!host.offscreenLinkIndicators || !host.showLinks || !timeline || !frame) {
    layer.replaceChildren();
    return;
  }
  const around = frame.getBoundingClientRect();
  const pane = timeline.getBoundingClientRect();
  const headHeight = head?.offsetHeight ?? 48;
  const room = pane.height - headHeight;
  const first = getRowAt(host, timeline.scrollTop - 1) + 1;
  const last = getRowAt(host, timeline.scrollTop + room) - 1;
  const box = new DOMRect(
    pane.left - around.left,
    pane.top - around.top + headHeight,
    pane.width,
    room,
  );
  const { above, below } = getExits(host, first, Math.max(first, last));
  const draw = (list: Exit[], top: number) => {
    const used = new Map<number, number>();
    return list.map((exit) => renderExit(host, exit, { top, box, used }));
  };
  const focused = (host.renderRoot as ShadowRoot).activeElement;
  const label = focused?.getAttribute('aria-label');
  layer.replaceChildren(
    ...draw(above, box.top + 2),
    ...draw(below, box.top + room - 26),
  );
  // A button that stays keeps the focus it had.
  if (focused?.classList.contains('link-exit'))
    [...layer.querySelectorAll('button')]
      .find((button) => button.getAttribute('aria-label') === label)
      ?.focus();
}

/** Keeps the buttons while the chart scrolls; call it after each picture. */
export function createExitSync(host: WarGanttChart): () => void {
  let layer: HTMLElement | undefined;
  const sync = () => {
    const frame = host.renderRoot.querySelector<HTMLElement>('.frame');
    if (!frame || (!layer && !host.offscreenLinkIndicators)) return;
    layer ??= host.ownerDocument.createElement('div');
    layer.className = 'link-exits';
    if (layer.parentNode !== frame) frame.append(layer);
    renderExits(host, layer);
  };
  host.renderRoot.addEventListener('scroll', sync, true);
  return sync;
}
