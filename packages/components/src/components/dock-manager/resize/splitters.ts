import type { WarDockManager } from '../war-dock-manager.js';
import {
  computeRange,
  computeSizes,
  getShares,
  getSplitters,
  getSplits,
} from './model.js';
import {
  applySizes,
  createResize,
  emitResize,
  getResizeHost,
  getSashes,
} from './session.js';

const ARROWS = {
  horizontal: ['ArrowLeft', 'ArrowRight'],
  vertical: ['ArrowUp', 'ArrowDown'],
} as const;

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

/** The share of its split that one key press moves a splitter. */
function computeStep(
  host: WarDockManager,
  event: KeyboardEvent,
  place: Place,
): number | null {
  if (event.key === 'Home') return -1;
  if (event.key === 'End') return 1;
  const [back, forward] = ARROWS[place.vertical ? 'vertical' : 'horizontal'];
  if (event.key !== back && event.key !== forward) return null;
  const step = event.shiftKey ? host.keyboardLargeStep : host.keyboardStep;
  const rtl = getResizeHost(host).direction === 'rtl' && !place.vertical;
  return (step / 100) * ((event.key === forward) === rtl ? -1 : 1);
}

/** Resizes by keyboard; arrows of the other axis do nothing. */
export function handleKey(host: WarDockManager, event: KeyboardEvent): void {
  const place = getPlace(host, event);
  if (!place) return;
  const delta = computeStep(host, event, place);
  if (delta === null) {
    if (event.key.startsWith('Arrow')) event.stopPropagation();
    return;
  }
  event.preventDefault();
  event.stopPropagation();
  const node = getSplits(getResizeHost(host).current)[place.order];
  if (!node) return;
  const before = getShares(node);
  const sizes = computeSizes(before, place.index, delta);
  // At a limit there is nothing to change or announce.
  if (sizes.every((value, i) => value === before[i])) return;
  const resize = createResize(host, place.order, place.index, 'keyboard');
  if (!resize) return;
  applySizes(host, resize, sizes);
  emitResize(host, 'war-resize', resize);
  emitResize(host, 'war-resize-end', resize);
}

/** Describes every splitter to assistive technology. */
export function syncSplitters(host: WarDockManager): void {
  const { current } = getResizeHost(host);
  const splits = getSplits(current);
  const sashes = getSashes(host);
  const percent = new Intl.NumberFormat(host.language || undefined, {
    style: 'percent',
  });
  getSplitters(current).forEach(({ order, index }, at) => {
    const node = splits[order];
    const sash = sashes[at];
    if (!node || !sash) return;
    const tabs = node['splitters'] as { tabIndex?: number }[] | undefined;
    const range = computeRange(getShares(node), index);
    const cell = sash.previousElementSibling as HTMLElement;
    // By position: `aria-controls` is a list, and an id may hold spaces.
    cell.id = `cell-${order}-${index}`;
    sash.setAttribute('aria-controls', cell.id);
    sash.setAttribute('aria-valuenow', String(range.now));
    sash.setAttribute('aria-valuemin', String(range.min));
    sash.setAttribute('aria-valuemax', String(range.max));
    sash.setAttribute('aria-valuetext', percent.format(range.now / 100));
    sash.tabIndex = tabs?.[index]?.tabIndex ?? 0;
  });
}
