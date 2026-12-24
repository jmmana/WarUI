import { css, type ReactiveController } from 'lit';
import type { WarDockManager } from '../war-dock-manager.js';
import { getSplitId, getSplits, parseSizes } from '../resize/model.js';
import {
  applySizes,
  createResize,
  emitResize,
  getResizeHost,
  getSplit,
} from '../resize/session.js';
import { openDrag, type DragEnd } from '../resize/pointer.js';
import { getPlace, handleKey, syncSplitters } from '../resize/splitters.js';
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
      if (close || pointer.button > 0) return;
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
  const resize = next && createResize(host, order, 0, 'api');
  if (!next || !resize)
    throw new RangeError(`setSizes: no sizes for split "${splitId}"`);
  applySizes(host, resize, next);
  emitResize(host, 'war-resize', resize);
  emitResize(host, 'war-resize-end', resize);
  return [...next];
}
