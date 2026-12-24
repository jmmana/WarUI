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
import { getChild, getWeights, isFixed, parsePixels } from './units.js';
import { handleAction } from './actions.js';
import { syncInitial } from './baseline.js';
import { syncAppearance, type SplitterLooks } from './appearance.js';
import { getSnapJump, getSnappedStep } from './snap.js';
import { getTarget } from './collapse.js';
import { resolveProposal } from './veto.js';

const ARROWS = {
  horizontal: ['ArrowLeft', 'ArrowRight'],
  vertical: ['ArrowUp', 'ArrowDown'],
} as const;

/** The options a splitter may set in its split's `splitters` list. */
export interface SplitterOptions extends SplitterLooks {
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

/** The way to the next snap point; null leaves the key to the page. */
function computeJump(
  host: WarDockManager,
  place: Place,
  direction: 1 | -1,
): number | null {
  const resize = createResize(host, place.order, place.index, 'keyboard');
  return resize && getSnapJump(resize, direction);
}

/** The pixels one key press moves a splitter, as percent of its split. */
function computeStep(
  host: WarDockManager,
  event: KeyboardEvent,
  place: Place,
  space: number,
): number | null {
  if (event.key === 'PageUp' || event.key === 'PageDown')
    return computeJump(host, place, event.key === 'PageDown' ? 1 : -1);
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
export function getSplitter(node: DockNode, index: number): SplitterOptions {
  const list = node['splitters'] as SplitterOptions[] | undefined;
  return list?.[index] ?? {};
}

/** Runs the splitter's action for Enter. */
function handleEnter(
  host: WarDockManager,
  event: KeyboardEvent,
  place: Place,
): void {
  event.preventDefault();
  event.stopPropagation();
  handleAction(host, place.order, place.index, 'keyboard');
}

/** Resizes by keyboard; arrows of the other axis do nothing. */
export function handleKey(host: WarDockManager, event: KeyboardEvent): void {
  const place = getPlace(host, event);
  const node = place && getSplits(getResizeHost(host).current)[place.order];
  if (!place || !node) return;
  if (event.key === 'Enter') {
    handleEnter(host, event, place);
    return;
  }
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
  const from = { node, before, index: place.index, space, splitId: '' };
  const isStep = event.key.startsWith('Arrow');
  const sizes = computeSizes(
    from,
    isStep ? getSnappedStep(from, delta) : delta,
  );
  // At a limit there is nothing to change or announce.
  if (sizes.every((size, i) => Math.abs(size - (before[i] ?? 0)) < space / 1e3))
    return;
  const resize = createResize(host, place.order, place.index, 'keyboard');
  if (!resize) return;
  const next = resolveProposal(host, resize, sizes);
  if (next) {
    applySizes(host, resize, next);
    emitResize(host, 'war-resize', resize);
  }
  emitResize(host, 'war-resize-end', resize, !next);
}

/** A limit as CSS: numbers are pixels, `'px'` and `'%'` are kept. */
function formatLimit(value: number | string | undefined): string {
  return typeof value === 'number' ? `${value}px` : (value ?? '');
}

/** True when a pane of the split sets a minimum or a maximum. */
function hasLimits(node: DockNode, count: number): boolean {
  return Array.from({ length: count }, (_, i) => getChild(node, i)).some(
    ({ minSize, maxSize }) => minSize !== undefined || maxSize !== undefined,
  );
}

/**
 * The `flex-grow` of each pane. Pixel and collapsed panes take no part in the
 * free space, so the others must add up to one to fill it.
 */
function computeGrow(node: DockNode, count: number): number[] {
  const weights = getWeights(node).slice(0, count);
  const shares = weights.map((weight, i) => {
    const { size, collapsed } = getChild(node, i);
    return collapsed || parsePixels(size) !== null ? 0 : weight;
  });
  const total = shares.reduce((a, b) => a + b, 0);
  const isWhole = shares.every((share, i) => share === weights[i]);
  const filled = isWhole
    ? weights
    : shares.map((share) => share / (total || 1));
  if (!hasLimits(node, count)) return filled;
  // A pane stopped at a limit leaves the others to fill the split. Browsers
  // only give out all the free space when their factors add up to one or more.
  const smallest = Math.min(...filled.filter((share) => share > 0));
  return filled.map((share) => share / (smallest || 1));
}

/** Lays out the panes of one split: pixel sizes, limits and fixed panes. */
function syncCells(node: DockNode, cells: HTMLElement[]): void {
  const vertical = node['orientation'] === 'vertical';
  const split = cells[0]?.parentElement;
  const grow = computeGrow(node, cells.length);
  cells.forEach((cell, i) => {
    const child = getChild(node, i);
    if (child.collapsed) {
      cell.style.flex = `0 0 ${child.collapsedSize ?? 0}px`;
      cell.style.minWidth = cell.style.minHeight = '';
      cell.style.maxWidth = cell.style.maxHeight = '';
      return;
    }
    const pixels = parsePixels(child.size);
    cell.style.flex =
      pixels === null
        ? `${grow[i] ?? 1} 1 0%`
        : `0 ${isFixed(node, i) ? 0 : 1} ${pixels}px`;
    // The split may have turned: the other axis keeps no limit.
    cell.style.minWidth = cell.style.minHeight = '';
    cell.style.maxWidth = cell.style.maxHeight = '';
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
  const target = getTarget(node, index);
  if (target === null) sash.removeAttribute('aria-expanded');
  else
    sash.setAttribute(
      'aria-expanded',
      String(!getChild(node, target).collapsed),
    );
  syncAppearance(sash, options);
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
  const splitters = getSplitters(current);
  splitters.forEach(({ order, index }, at) => {
    const node = splits[order];
    const split = sashes[at]?.parentElement;
    if (node && split && index === 0) syncCells(node, getCells(split));
  });
  syncInitial(host);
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
        : host.text('dockManagerPixels', {
            size: Math.round(measure.pixels[index] ?? 0),
          });
    syncSplitter(sash, node, index, range, text);
  });
}
