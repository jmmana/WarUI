import type { WarDockManager } from '../war-dock-manager.js';
import { getSplitId } from './model.js';
import { openDrag, type DragEnd } from './pointer.js';
import { getSplit } from './session.js';
import { isFixed } from './units.js';
import { getPlace, getSplitter, isDisabled } from './splitters.js';
import { handlePress } from './touch.js';

/** What a drag relies on: the split, its panes and its direction. */
function getShape(host: WarDockManager, order: number): string {
  const node = getSplit(host, order);
  if (!node) return '';
  const fixed = node.children?.map((_, i) => (isFixed(node, i) ? 1 : 0));
  return `${getSplitId(node, order)} ${fixed?.join('')} ${String(node['orientation'])}`;
}

/** Starts drags on splitters; `close` ends the one running or still waiting. */
export function createDrags(host: WarDockManager) {
  let close: ((end: DragEnd) => void) | null = null;
  let order = 0;
  let shape = '';
  let giveUp: (() => void) | undefined;
  return {
    start(event: Event): void {
      const pointer = event as PointerEvent;
      const place = getPlace(host, event);
      if (!place) return;
      event.stopPropagation();
      // Also stops text selection; a second pointer starts no other drag.
      event.preventDefault();
      const node = getSplit(host, place.order);
      const isBusy = !!close || pointer.button > 0;
      if (isBusy || !node || isDisabled(node, place.index)) return;
      giveUp?.();
      order = place.order;
      shape = getShape(host, order);
      const open = (): void => {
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
      const looks = getSplitter(node, place.index);
      giveUp = handlePress(place.sash, pointer, looks, () => {
        if (!close) open();
      });
    },
    close(end: DragEnd): void {
      giveUp?.();
      close?.(end);
    },
    /**
     * Ends a drag whose split is gone or changed. A layout that the app sends
     * back after `war-layout-change` keeps the same split, so it goes on.
     */
    sync(): void {
      if (getShape(host, order) === shape) return;
      giveUp?.();
      close?.('drop');
    },
  };
}
