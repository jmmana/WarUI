import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import type { WarDockManager } from '../war-dock-manager.js';
import { getSplitters, getSplits } from './model.js';
import {
  applySizes,
  computeSizes,
  createResize,
  emitResize,
  getCells,
  getResizeHost,
  getSashes,
  measureSplit,
} from './session.js';
import {
  getChild,
  getLimits,
  getWeights,
  isFixed,
  parsePixels,
} from './units.js';

const ARROWS = {
  horizontal: ['ArrowLeft', 'ArrowRight'],
  vertical: ['ArrowUp', 'ArrowDown'],
} as const;

/** The options a splitter may set in its split's `splitters` list. */
export interface SplitterOptions {
  disabled?: boolean;
  focusableWhenDisabled?: boolean;
  tabIndex?: number;
}

/** Where a splitter element sits in the layout. */
export interface Place {
  sash: HTMLElement;
  order: number;
  index: number;
  vertical: boolean;
}

/** Finds the splitter an event started on. */
export function getPlace(host: WarDockManager, event: Event): Place | null {
  const sash = event.composedPath()[0] as HTMLElement;
  const at = getSashes(host).indexOf(sash);
  const splitter = getSplitters(getResizeHost(host).current)[at];
  if (!splitter) return null;
  return {
    ...splitter,
    sash,
    vertical: sash.parentElement?.dataset['orientation'] === 'vertical',
  };
}

/** The pixels one key press moves a splitter, as percent of its split. */
function computeStep(
  host: WarDockManager,
  event: KeyboardEvent,
  place: Place,
  space: number,
): number | null {
  if (event.key === 'Home') return -space;
  if (event.key === 'End') return space;
  const [back, forward] = ARROWS[place.vertical ? 'vertical' : 'horizontal'];
  if (event.key !== back && event.key !== forward) return null;
  const step = event.shiftKey ? host.keyboardLargeStep : host.keyboardStep;
  const rtl = getResizeHost(host).direction === 'rtl' && !place.vertical;
  return (step / 100) * space * ((event.key === forward) === rtl ? -1 : 1);
}

/** True when a splitter cannot move: disabled, or beside a fixed pane. */
export function isDisabled(node: DockNode, index: number): boolean {
  const splitter = getSplitter(node, index);
  return splitter.disabled || isFixed(node, index) || isFixed(node, index + 1);
}

/** The options of one splitter. */
function getSplitter(node: DockNode, index: number): SplitterOptions {
  const list = node['splitters'] as SplitterOptions[] | undefined;
  return list?.[index] ?? {};
}

/** Resizes by keyboard; arrows of the other axis do nothing. */
export function handleKey(host: WarDockManager, event: KeyboardEvent): void {
  const place = getPlace(host, event);
  const node = place && getSplits(getResizeHost(host).current)[place.order];
  if (!place || !node) return;
  const { space } = measureSplit(host, place.order);
  const delta = computeStep(host, event, place, space);
  if (delta === null) {
    if (event.key.startsWith('Arrow')) event.stopPropagation();
    return;
  }
  event.preventDefault();
  event.stopPropagation();
  if (isDisabled(node, place.index)) return;
  const { pixels: before } = measureSplit(host, place.order);
  const sizes = computeSizes(
    { node, before, index: place.index, space },
    delta,
  );
  // At a limit there is nothing to change or announce.
  if (sizes.every((size, i) => Math.abs(size - (before[i] ?? 0)) < space / 1e3))
    return;
  const resize = createResize(host, place.order, place.index, 'keyboard');
  if (!resize) return;
  applySizes(host, resize, sizes);
  emitResize(host, 'war-resize', resize);
  emitResize(host, 'war-resize-end', resize);
}

/** A limit as CSS: numbers are pixels, `'px'` and `'%'` are kept. */
function formatLimit(value: number | string | undefined): string {
  return typeof value === 'number' ? `${value}px` : (value ?? '');
}

/** Lays out the panes of one split: pixel sizes, limits and fixed panes. */
function syncCells(node: DockNode, cells: HTMLElement[]): void {
  const vertical = node['orientation'] === 'vertical';
  const split = cells[0]?.parentElement;
  const weights = getWeights(node);
  cells.forEach((cell, i) => {
    const child = getChild(node, i);
    const pixels = parsePixels(child.size);
    cell.style.flex =
      pixels === null
        ? `${weights[i] ?? 1} 1 0%`
        : `0 ${isFixed(node, i) ? 0 : 1} ${pixels}px`;
    cell.style[vertical ? 'minHeight' : 'minWidth'] = formatLimit(
      child.minSize,
    );
    cell.style[vertical ? 'maxHeight' : 'maxWidth'] = formatLimit(
      child.maxSize,
    );
  });
  const limited = cells.some((_, i) => getChild(node, i).minSize !== undefined);
  if (split)
    split.style.overflow = limited
      ? node['minOverflow'] === 'clip'
        ? 'hidden'
        : 'auto'
      : '';
}

/** Where one splitter is and how far it goes, as percentages of its split. */
function computeRange(
  node: DockNode,
  measure: { pixels: number[]; space: number },
  index: number,
): { now: number; min: number; max: number } {
  const { pixels: before, space } = measure;
  const percent = (list: number[]): number =>
    Math.round(
      (list.slice(0, index + 1).reduce((a, b) => a + b, 0) / space) * 100,
    );
  const reach = (delta: number): number =>
    percent(computeSizes({ node, before, index, space }, delta));
  return { now: percent(before), min: reach(-space), max: reach(space) };
}

/** Sets what assistive technology and the pointer see of one splitter. */
function syncSplitter(
  sash: HTMLElement,
  node: DockNode,
  index: number,
  range: { now: number; min: number; max: number },
  text: string,
): void {
  const disabled = isDisabled(node, index);
  const options = getSplitter(node, index);
  sash.setAttribute('aria-valuenow', String(range.now));
  sash.setAttribute('aria-valuemin', String(disabled ? range.now : range.min));
  sash.setAttribute('aria-valuemax', String(disabled ? range.now : range.max));
  sash.setAttribute('aria-valuetext', text);
  if (disabled) sash.setAttribute('aria-disabled', 'true');
  else sash.removeAttribute('aria-disabled');
  sash.style.cursor = disabled ? 'default' : '';
  sash.tabIndex =
    disabled && !options.focusableWhenDisabled ? -1 : (options.tabIndex ?? 0);
}

/** Lays out every split and describes every splitter. */
export function syncSplitters(host: WarDockManager): void {
  const { current } = getResizeHost(host);
  const splits = getSplits(current);
  const sashes = getSashes(host);
  const percent = new Intl.NumberFormat(host.language || undefined, {
    style: 'percent',
  });
  const pixels = new Intl.NumberFormat(host.language || undefined, {
    style: 'unit',
    unit: 'pixel',
    unitDisplay: 'long',
    maximumFractionDigits: 0,
  });
  const splitters = getSplitters(current);
  splitters.forEach(({ order, index }, at) => {
    const node = splits[order];
    const split = sashes[at]?.parentElement;
    if (node && split && index === 0) syncCells(node, getCells(split));
  });
  splitters.forEach(({ order, index }, at) => {
    const node = splits[order];
    const sash = sashes[at];
    if (!node || !sash) return;
    const measure = measureSplit(host, order);
    const range = computeRange(node, measure, index);
    const cell = sash.previousElementSibling as HTMLElement;
    // By position: `aria-controls` is a list, and an id may hold spaces.
    cell.id = `cell-${order}-${index}`;
    sash.setAttribute('aria-controls', cell.id);
    const text =
      parsePixels(getChild(node, index).size) === null
        ? percent.format(range.now / 100)
        : pixels.format(measure.pixels[index] ?? 0);
    syncSplitter(sash, node, index, range, text);
  });
}
