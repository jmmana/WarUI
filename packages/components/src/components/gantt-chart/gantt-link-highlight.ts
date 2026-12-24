/** Which lines and bars stand out: under the pointer, in focus or in a chain. */
import { handleAnnounce } from './gantt-announce.js';
import { GanttFormat } from './gantt-format.js';
import { getChain } from './gantt-link-chain.js';
import { createLinkTip } from './gantt-link-tip.js';
import { formatLink } from './gantt-link-format.js';
import { getLinkId } from './gantt-link-id.js';
import { getPointedLink, getSurface } from './gantt-link-surface.js';
import { setPartMessages } from './gantt-part-messages.js';
import { getData } from './gantt-state.js';
import type { WarGanttChart } from './war-gantt-chart.js';

setPartMessages();

const MARKS = ['hl', 'hl-in', 'hl-out', 'chain'];
const ANNOUNCED = {
  upstream: 'ChainUpstream',
  downstream: 'ChainDownstream',
  both: 'ChainBoth',
};

interface Pointed {
  task?: string | undefined;
  link?: string | undefined;
}

/** The row that stands for a task: its own, or of the summary that hides it. */
function getRowId(host: WarGanttChart, id: string): string {
  let node = getData(host).model.byId.get(id);
  let shown = node;
  for (; node?.parent; node = node.parent)
    if (host.collapsed.has(node.parent.id)) shown = node.parent;
  return shown?.id ?? id;
}

/** `from>to` of the rows a link runs between. */
const formatEnds = (host: WarGanttChart, from: unknown, to: unknown) =>
  `${getRowId(host, String(from))}>${getRowId(host, String(to))}`;

/** The task or link under the pointer. */
function getPointed(host: WarGanttChart, event: Event): Pointed {
  const target = event.composedPath()[0] as Element;
  const link = getPointedLink(host, event);
  if (link !== undefined) return { link };
  const bar = target.closest?.('.bar[data-id], .row[data-id]');
  return { task: (bar as HTMLElement | null)?.dataset['id'] };
}

/** The classes each line and bar gets for what is pointed at and chosen. */
function computeMarks(host: WarGanttChart, pointed: Pointed) {
  const lines = new Map<string, string>();
  const bars = new Map<string, string>();
  const chosen = pointed.link
    ? host.dependencies.find((link) => getLinkId(host, link) === pointed.link)
    : undefined;
  if (chosen) {
    lines.set(formatEnds(host, chosen.from, chosen.to), 'hl');
    for (const id of [chosen.from, chosen.to])
      bars.set(getRowId(host, String(id)), 'link-end');
  }
  const task = pointed.task ? getRowId(host, pointed.task) : undefined;
  if (task)
    for (const link of host.dependencies) {
      const from = getRowId(host, String(link.from));
      const to = getRowId(host, String(link.to));
      if (from !== task && to !== task) continue;
      lines.set(`${from}>${to}`, to === task ? 'hl-in' : 'hl-out');
      bars.set(from === task ? to : from, 'link-end');
    }
  return { lines, bars };
}

/** The marks of the chain of the selected task, under those of the pointer. */
function applyChain(
  host: WarGanttChart,
  marks: ReturnType<typeof computeMarks>,
): number {
  const own = host.highlightChain;
  const { selectedId } = host;
  if (!own || own === 'none' || !selectedId || host.chainDepth === 0) return 0;
  const { tasks, links } = getChain(host, selectedId);
  const wanted = new Set(links);
  for (const link of host.dependencies) {
    if (!wanted.has(getLinkId(host, link))) continue;
    const ends = formatEnds(host, link.from, link.to);
    if (!marks.lines.has(ends)) marks.lines.set(ends, 'chain');
  }
  for (const id of [selectedId, ...tasks]) {
    const row = getRowId(host, id);
    if (!marks.bars.has(row)) marks.bars.set(row, 'chain-end');
  }
  return tasks.length;
}

/** Puts the classes on what is drawn now. */
function applyMarks(host: WarGanttChart, pointed: Pointed): number {
  const marks = computeMarks(host, pointed);
  const count = applyChain(host, marks);
  const root = host.renderRoot;
  const svg = root.querySelector('.links');
  const isDimmed = !!host.dimUnrelatedLinks && marks.lines.size > 0;
  svg?.classList.toggle('dim', isDimmed);
  root.querySelector('.frame')?.classList.toggle('dim', isDimmed && count > 0);
  for (const line of root.querySelectorAll<SVGGElement>('g[data-from]')) {
    const { from, to } = line.dataset;
    const mark = marks.lines.get(`${from}>${to}`);
    for (const name of MARKS) line.classList.toggle(name, name === mark);
  }
  const surface = getSurface(host);
  surface.marks = { lines: marks.lines, isDimmed };
  surface.paint?.();
  for (const bar of root.querySelectorAll<HTMLElement>('.bar[data-id]')) {
    const mark = marks.bars.get(bar.dataset['id']!);
    bar.classList.toggle('link-end', mark === 'link-end');
    bar.classList.toggle('chain-end', mark === 'chain-end');
  }
  return count;
}

/** Tells the application which link is under the pointer. */
function handleHover(host: WarGanttChart, id: string | undefined): void {
  if (!host.linkHoverHighlight) return;
  const link = host.dependencies.find((item) => getLinkId(host, item) === id);
  host.onLinkHover?.(link && formatLink(link));
}

/** Listens on the chart; calls back with what is pointed at. */
function createPointing(
  host: WarGanttChart,
  apply: (
    next: Pointed,
    event: PointerEvent | undefined,
    isSame: boolean,
  ) => void,
): (next: Pointed, event?: PointerEvent) => void {
  const root = host.renderRoot as ShadowRoot;
  let last: Pointed = {};
  const point = (next: Pointed, event?: PointerEvent): void => {
    const isSame = next.link === last.link && next.task === last.task;
    last = next;
    apply(next, event, isSame);
  };
  const handle = (event: PointerEvent) => point(getPointed(host, event), event);
  root.addEventListener('pointerover', handle as EventListener);
  // A painted line has no element to enter: each move looks again.
  root.addEventListener('pointermove', ((event: PointerEvent) => {
    if (getSurface(host).hit) handle(event);
  }) as EventListener);
  // A finger has no hover: a tap points, and stays until the next one.
  root.addEventListener('pointerdown', handle as EventListener);
  root.addEventListener('pointerout', ((event: PointerEvent) => {
    const next = event.relatedTarget as Node | null;
    const isIn = !!next && root.contains(next);
    if (event.pointerType !== 'touch' && !isIn) point({});
  }) as EventListener);
  return point;
}

/** Listens for the pointer and repaints after each picture of the chart. */
export function createHighlight(host: WarGanttChart) {
  const root = host.renderRoot as ShadowRoot;
  const tip = createLinkTip(host);
  let pointed: Pointed = {};
  let told = '';
  let isUsed = false;

  const isOn = () => !!host.linkHoverHighlight && !host.draft && !host.linkFrom;
  /** The pointer first, then the chosen link, then the task with the keys. */
  const getFocus = (): Pointed => {
    if (!isOn()) return {};
    if (pointed.link ?? pointed.task) return pointed;
    if (host.selectedLinkId) return { link: host.selectedLinkId };
    const held = root.activeElement?.closest('.row, .bar, [data-id]');
    return { task: held ? host.activeId : undefined };
  };

  const sync = (): void => {
    const isWanted =
      !!host.linkHoverHighlight ||
      (!!host.highlightChain && host.highlightChain !== 'none');
    // Nothing to take away unless something was marked before.
    if (!isWanted && !isUsed) return;
    isUsed = isWanted;
    const count = applyMarks(host, getFocus());
    const key = count
      ? `${host.selectedId} ${host.highlightChain} ${count}`
      : '';
    if (key && key !== told) {
      const fmt = new GanttFormat(host.languageTag);
      const own = host.highlightChain as keyof typeof ANNOUNCED;
      handleAnnounce(host, fmt.text(ANNOUNCED[own], { count }));
    }
    told = key;
  };
  root.addEventListener('focusin', () => sync());
  root.addEventListener('focusout', () => queueMicrotask(sync));

  const point = createPointing(host, (next, event, isSame) => {
    pointed = next;
    tip.apply(isOn() ? next.link : undefined, event);
    if (isSame) return;
    handleHover(host, next.link);
    sync();
  });
  return { sync, close: () => point({}) };
}
