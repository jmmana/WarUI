import { css, type ReactiveController } from 'lit';
import type { WarDockManager } from '../war-dock-manager.js';
import {
  computeRange,
  computeSizes,
  getShares,
  getSplitId,
  getSplitters,
  getSplits,
  parseSizes,
} from './resize-model.js';
import {
  applySizes,
  createResize,
  emitResize,
  getResizeHost,
  getSashes,
  getSplit,
} from './resize-session.js';
import { openDrag } from './resize-pointer.js';

export const styles = css`
  :host([data-resizing]) {
    user-select: none;
    -webkit-user-select: none;
    cursor: col-resize;
  }
  :host([data-resizing='vertical']) {
    cursor: row-resize;
  }
`;

const ARROWS = {
  horizontal: ['ArrowLeft', 'ArrowRight'],
  vertical: ['ArrowUp', 'ArrowDown'],
} as const;
const OTHER = {
  horizontal: ['ArrowUp', 'ArrowDown'],
  vertical: ['ArrowLeft', 'ArrowRight'],
} as const;

/** Where a splitter element sits in the layout. */
interface Place {
  order: number;
  index: number;
  vertical: boolean;
}

/** Finds the splitter an event started on. */
function getPlace(
  host: WarDockManager,
  event: Event,
): (Place & { sash: HTMLElement }) | null {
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
  const axis = place.vertical ? 'vertical' : 'horizontal';
  const [back, forward] = ARROWS[axis];
  if (event.key !== back && event.key !== forward) return null;
  const step = event.shiftKey ? host.keyboardLargeStep : host.keyboardStep;
  const flip =
    getResizeHost(host).direction === 'rtl' && !place.vertical ? -1 : 1;
  return (step / 100) * (event.key === forward ? flip : -flip);
}

/** Resizes by keyboard; arrows of the other axis do nothing. */
function handleKey(host: WarDockManager, event: KeyboardEvent): void {
  const place = getPlace(host, event);
  if (!place) return;
  const axis = place.vertical ? 'vertical' : 'horizontal';
  const delta = computeStep(host, event, place);
  if (delta === null) {
    if ((OTHER[axis] as readonly string[]).includes(event.key))
      event.stopPropagation();
    return;
  }
  event.preventDefault();
  event.stopPropagation();
  const resize = createResize(host, place.order, place.index, 'keyboard');
  if (!resize) return;
  applySizes(host, resize, computeSizes(resize.before, place.index, delta));
  emitResize(host, 'war-resize', resize);
  emitResize(host, 'war-resize-end', resize);
}

/** Describes every splitter to assistive technology. */
function syncSplitters(host: WarDockManager): void {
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
    const id = getSplitId(node, order);
    const tabs = node['splitters'] as { tabIndex?: number }[] | undefined;
    const range = computeRange(getShares(node), index);
    const cell = sash.previousElementSibling as HTMLElement;
    cell.id = `cell-${id}-${index}`;
    sash.setAttribute('aria-controls', cell.id);
    sash.setAttribute('aria-valuenow', String(range.now));
    sash.setAttribute('aria-valuemin', String(range.min));
    sash.setAttribute('aria-valuemax', String(range.max));
    sash.setAttribute('aria-valuetext', percent.format(range.now / 100));
    sash.tabIndex = tabs?.[index]?.tabIndex ?? 0;
  });
}

/** Takes over the splitters of one dock manager once this feature loads. */
export function createController(host: WarDockManager): ReactiveController & {
  willUpdate(changed: Map<PropertyKey, unknown>): void;
  updated(): void;
} {
  let close: ((restore: boolean) => void) | null = null;
  let observer: ResizeObserver | null = null;
  let size = '';
  let frame = 0;

  const key = (event: Event): void => handleKey(host, event as KeyboardEvent);
  const down = (event: Event): void => {
    const pointer = event as PointerEvent;
    const place = getPlace(host, event);
    if (!place) return;
    event.stopPropagation();
    // Also stops text selection; a second pointer must not start a new drag.
    event.preventDefault();
    if (close || pointer.button > 0) return;
    place.sash.focus({ preventScroll: true });
    close = openDrag(
      host,
      place.sash,
      pointer,
      place.order,
      place.index,
      () => (close = null),
    );
  };
  const report = (): void => {
    frame = 0;
    const rect = host.getBoundingClientRect();
    const next = `${rect.width}x${rect.height}`;
    const first = size === '';
    if (next === size) return;
    size = next;
    if (first) return;
    const splits = getSplits(getResizeHost(host).current);
    host.dispatchEvent(
      new CustomEvent('war-container-resize', {
        bubbles: true,
        composed: true,
        detail: {
          source: 'container',
          width: rect.width,
          height: rect.height,
          splits: splits.map((node, order) => ({
            splitId: getSplitId(node, order),
            sizes: getShares(node),
          })),
        },
      }),
    );
  };

  return {
    hostConnected() {
      host.renderRoot.addEventListener('keydown', key, true);
      host.renderRoot.addEventListener('pointerdown', down, true);
      const view = host.ownerDocument.defaultView;
      if (!view?.ResizeObserver) return;
      observer = new view.ResizeObserver(() => {
        frame ||= view.requestAnimationFrame(report);
      });
      observer.observe(host);
    },
    hostDisconnected() {
      close?.(true);
      observer?.disconnect();
      size = '';
      host.renderRoot.removeEventListener('keydown', key, true);
      host.renderRoot.removeEventListener('pointerdown', down, true);
    },
    willUpdate(changed) {
      // A new layout ends the drag that was changing the old one.
      if (changed.has('layout')) close?.(false);
    },
    updated() {
      syncSplitters(host);
    },
  };
}

/** Sets the shares of one split, as `setSizes` of the element does. */
export function setSizes(
  host: WarDockManager,
  splitId: string,
  sizes: number[],
): number[] {
  const order = getSplits(getResizeHost(host).current).findIndex(
    (node, i) => getSplitId(node, i) === splitId,
  );
  const node = getSplit(host, order);
  const next = node && parseSizes(sizes, node.children?.length ?? 0);
  if (!next) throw new RangeError(`setSizes: no sizes for split "${splitId}"`);
  const resize = createResize(host, order, 0, 'api');
  if (!resize) return next;
  applySizes(host, resize, next);
  emitResize(host, 'war-resize', resize);
  emitResize(host, 'war-resize-end', resize);
  return [...next];
}
