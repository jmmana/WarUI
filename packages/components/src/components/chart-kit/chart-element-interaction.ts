import { nothing, svg, type SVGTemplateResult } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import type { WarChartMark } from './chart-types.js';
import type { ChartElementHost } from './chart-element-host.js';
import type { WarChartElement } from './chart-element.js';

/** Executes markNode for WarChartElement. */
export function markNode(host: ChartElementHost, key: string): SVGGElement | undefined {
  return [...host.renderRoot.querySelectorAll<SVGGElement>('.mark')].find(
    (node) => node.dataset['key'] === key,
  );
}

/** Executes mark for WarChartElement. */
export function mark(host: ChartElementHost, mark: WarChartMark, index: number, content: SVGTemplateResult | SVGTemplateResult[], transform = '',): SVGTemplateResult {
  const selected = host.selected.includes(mark.key);
  const marks = host.visible();
  const current = marks.some((m) => m.key === host.focusKey)
    ? host.focusKey
    : marks[0]?.key;
  const highlighted = host.highlightKeys.length
    ? host.highlightKeys
    : host.active
      ? [host.active]
      : [];
  const lit =
    highlighted.includes(mark.key) ||
    highlighted.includes(host.legendKey(mark));
  const dim =
    (highlighted.length > 0 && !lit) ||
    (host.selected.length > 0 && !selected);
  const button = host.selectionMode !== 'none' || !!mark.children?.length;
  return svg`<g class="mark ${selected ? 'selected' : ''} ${lit ? 'active' : ''} ${dim ? 'dim' : ''}"
    part="mark ${selected ? 'mark-selected' : ''}"
    data-key=${mark.key}
    data-testid="mark"
    style=${cssomStyle({ '--index': String(index) })}
    transform=${transform || nothing}
    tabindex=${mark.key === current ? 0 : -1}
    role=${button ? 'button' : 'img'}
    aria-pressed=${host.selectionMode !== 'none' ? String(selected) : nothing}
    aria-label=${host.describe(mark)}>${content}</g>`;
}

/** Executes fill for WarChartElement. */
export function fill(host: ChartElementHost, mark: WarChartMark, index: number): string {
  return host.patterns || host.gradient
    ? `url(#${host.uid}-${index})`
    : mark.color;
}

/** Executes defs for WarChartElement. */
export function defs(host: ChartElementHost, marks: WarChartMark[]) {
  if (host.gradient)
    return svg`<defs>${marks.map(
      (
        m,
        i,
      ) => svg`<linearGradient id="${host.uid}-${i}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="color-mix(in srgb, ${m.color} 65%, var(--war-color-surface))"></stop>
        <stop offset="1" stop-color=${m.color}></stop></linearGradient>`,
    )}</defs>`;
  if (!host.patterns) return nothing;
  const motifs = [
    'M0 8L8 0',
    'M0 0L8 8',
    'M0 4H8',
    'M4 0V8',
    'M0 4H8M4 0V8',
    'M3 3h2v2h-2Z',
  ];
  return svg`<defs>${marks.map(
    (
      m,
      i,
    ) => svg`<pattern id="${host.uid}-${i}" width="8" height="8" patternUnits="userSpaceOnUse">
      <rect width="8" height="8" fill=${m.color}></rect>
      <path d=${motifs[i % motifs.length]!} stroke="var(--war-color-surface)" stroke-width="1.5" fill="none"></path></pattern>`,
  )}</defs>`;
}

/** Executes markFrom for WarChartElement. */
export function markFrom(host: ChartElementHost, event: Event): WarChartMark | undefined {
  const node = (event.target as Element).closest?.<SVGGElement>('.mark');
  return node
    ? host.marks.find((m) => m.key === node.dataset['key'])
    : undefined;
}

/** Executes tipAt for WarChartElement. */
export function tipAt(host: ChartElementHost, key: string, pinned = false): void {
  const node = host.markNode(key);
  const plot = host.renderRoot.querySelector('.plot');
  if (!node || !plot) return;
  const box = (node.querySelector('.shape') ?? node).getBoundingClientRect();
  const origin = plot.getBoundingClientRect();
  host.tip = {
    key,
    x: box.x + box.width / 2 - origin.x,
    y: box.y + box.height / 2 - origin.y,
    pinned,
  };
}

/** Executes showTooltip for WarChartElement. */
export function showTooltip(host: ChartElementHost, key: string, pinned = false): void {
  host.active = key;
  host.tipAt(key, pinned);
}

/** Executes hideTooltip for WarChartElement. */
export function hideTooltip(host: ChartElementHost): void {
  host.tip = null;
  host.active = '';
}

/** Executes over for WarChartElement. */
export function over(host: ChartElementHost, event: Event): void {
  const mark = host.markFrom(event);
  if (!mark || host.active === mark.key) return;
  host.active = mark.key;
  if (!host.tip?.pinned) host.tipAt(mark.key);
  host.emit('item-hover', host.detail(mark));
}

/** Executes out for WarChartElement. */
export function out(host: ChartElementHost): void {
  host.active = '';
  if (!host.tip?.pinned) host.tip = null;
}

/** Executes activate for WarChartElement. */
export function activate(host: ChartElementHost, mark: WarChartMark, extend = false): void {
  if (!host.emit('item-click', host.detail(mark), { cancelable: true }))
    return;
  if (host.pinTooltip) host.tipAt(mark.key, true);
  if (!host.drillDown(mark.key)) host.select(mark.key, extend);
}

/** Executes press for WarChartElement. */
export function press(host: ChartElementHost, event: MouseEvent): void {
  const mark = host.markFrom(event);
  if (!mark) return host.hideTooltip();
  host.focusKey = mark.key;
  host.activate(mark, event.shiftKey);
}

/** Executes menu for WarChartElement. */
export function menu(host: ChartElementHost, event: Event, mark: WarChartMark): void {
  const box = host.markNode(mark.key)?.getBoundingClientRect();
  const x =
    (event as MouseEvent).clientX || (box ? box.x + box.width / 2 : 0);
  const y =
    (event as MouseEvent).clientY || (box ? box.y + box.height / 2 : 0);
  if (
    !host.emit(
      'item-menu',
      { ...host.detail(mark), x, y },
      { cancelable: true },
    )
  )
    event.preventDefault();
}

/** Executes key for WarChartElement. */
export function key(host: ChartElementHost, event: KeyboardEvent): void {
  const mark = host.markFrom(event);
  if (!mark) return;
  const keys = host.visible().map((m) => m.key);
  const at = keys.indexOf(mark.key);
  const rtl = host.direction === 'rtl';
  const step = {
    ArrowRight: rtl ? -1 : 1,
    ArrowLeft: rtl ? 1 : -1,
    ArrowDown: 1,
    ArrowUp: -1,
  }[event.key];
  let next: string | undefined;
  if (step !== undefined)
    next = keys[(at + step + keys.length) % keys.length];
  else if (event.key === 'Home') next = keys[0];
  else if (event.key === 'End') next = keys.at(-1);
  else if (event.key === 'Enter' || event.key === ' ')
    host.activate(mark, event.shiftKey);
  else if (event.key === 'Escape') {
    if (host.tip) host.hideTooltip();
    else if (host.selected.length) host.clearSelection();
    else host.drillUp();
  } else if (event.key === 'Backspace') host.drillUp();
  else if (
    event.key === 'ContextMenu' ||
    (event.shiftKey && event.key === 'F10')
  )
    host.menu(event, mark);
  else return;
  event.preventDefault();
  if (next === undefined) return;
  if (event.shiftKey && host.selectionMode === 'multiple') {
    host.anchor ||= mark.key;
    host.select(next, true);
  }
  host.focusItem(next);
}

/** Executes focused for WarChartElement. */
export function focused(host: ChartElementHost, event: Event): void {
  const mark = host.markFrom(event);
  if (!mark) return;
  host.focusKey = mark.key;
  host.active = mark.key;
  host.tipAt(mark.key);
}
