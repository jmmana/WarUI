import { css, type ReactiveController } from 'lit';
import type { WarDockManager } from '../war-dock-manager.js';
import { getSplitId, getSplits } from '../resize/model.js';
import {
  applySizes,
  createResize,
  emitResize,
  getResizeHost,
  getSplit,
  measureSplit,
} from '../resize/session.js';
import { getUnits, parseRequest } from '../resize/units.js';
import { openDrag, type DragEnd } from '../resize/pointer.js';
import {
  getPlace,
  handleKey,
  isDisabled,
  syncSplitters,
} from '../resize/splitters.js';
import { syncContainer } from '../resize/container.js';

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

/** What a drag relies on: the split, its panes and its direction. */
function getShape(host: WarDockManager, order: number): string {
  const node = getSplit(host, order);
  return node
    ? `${getSplitId(node, order)} ${node.children?.length} ${String(node['orientation'])}`
    : '';
}

/** Starts drags on splitters; `close` ends the one running. */
function createDrags(host: WarDockManager) {
  let close: ((end: DragEnd) => void) | null = null;
  let order = 0;
  let shape = '';
  return {
    start(event: Event): void {
      const pointer = event as PointerEvent;
      const place = getPlace(host, event);
      if (!place) return;
      event.stopPropagation();
      // Also stops text selection; a second pointer starts no other drag.
      event.preventDefault();
      const node = getSplit(host, place.order);
      if (close || pointer.button > 0 || !node) return;
      if (isDisabled(node, place.index)) return;
      place.sash.focus({ preventScroll: true });
      order = place.order;
      shape = getShape(host, order);
      close = openDrag(
        host,
        place.sash,
        pointer,
        place.order,
        place.index,
        () => (close = null),
      );
    },
    close(end: DragEnd): void {
      close?.(end);
    },
    /**
     * Ends a drag whose split is gone or changed. A layout that the app sends
     * back after `war-layout-change` keeps the same split, so it goes on.
     */
    sync(): void {
      if (close && getShape(host, order) !== shape) close('drop');
    },
  };
}

/** Takes over the splitters of one dock manager once this feature loads. */
export function createController(host: WarDockManager): ReactiveController {
  const drags = createDrags(host);
  const key = (event: Event): void => handleKey(host, event as KeyboardEvent);
  const down = (event: Event): void => drags.start(event);
  let stop: (() => void) | null = null;
  return {
    hostConnected() {
      host.renderRoot.addEventListener('keydown', key, true);
      host.renderRoot.addEventListener('pointerdown', down, true);
      stop = syncContainer(host);
    },
    hostDisconnected() {
      drags.close('restore');
      stop?.();
      host.renderRoot.removeEventListener('keydown', key, true);
      host.renderRoot.removeEventListener('pointerdown', down, true);
    },
    hostUpdate() {
      drags.sync();
    },
    hostUpdated() {
      syncSplitters(host);
    },
  };
}

/** The position of the split with this id; throws when there is none. */
function getOrder(host: WarDockManager, splitId: string, what: string): number {
  const order = getSplits(getResizeHost(host).current).findIndex(
    (node, i) => getSplitId(node, i) === splitId,
  );
  if (order < 0) throw new RangeError(`${what}: no split "${splitId}"`);
  return order;
}

/** Sets the sizes of one split, as `setSizes` of the element does. */
export function setSizes(
  host: WarDockManager,
  splitId: string,
  sizes: (number | string)[],
): number[] {
  const order = getOrder(host, splitId, 'setSizes');
  const node = getSplit(host, order);
  const { space } = measureSplit(host, order);
  const next = node && parseRequest(node, sizes, space);
  const resize = next && createResize(host, order, 0, 'api');
  if (!next || !resize)
    throw new RangeError(`setSizes: no sizes for split "${splitId}"`);
  applySizes(host, resize, next);
  emitResize(host, 'war-resize', resize);
  emitResize(host, 'war-resize-end', resize);
  const total = next.reduce((a, b) => a + b, 0);
  return next.map((value) => value / total);
}

/** The configured and resolved size of each pane of one split. */
export function getSizes(
  host: WarDockManager,
  splitId: string,
): { size: number | string; pixels: number }[] {
  const order = getOrder(host, splitId, 'getSizes');
  const node = getSplit(host, order);
  const { pixels, space } = measureSplit(host, order);
  return (node ? getUnits(node) : []).map((size, i) => ({
    size,
    pixels: space > 1 ? (pixels[i] ?? 0) : 0,
  }));
}
