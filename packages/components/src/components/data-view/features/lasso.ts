/** Rubber-band selection, loaded while `lassoSelection` is on. */
import type { WarFeatureController } from '../../../base/features.js';
import type { DataViewHost } from '../data-view-host.js';
import { LassoDrag } from '../lasso-drag.js';
import { normalizeMode } from '../selection.js';

/** Creates the listener that starts a drag on the empty space of the list. */
export function createController(host: DataViewHost): WarFeatureController {
  let drag: LassoDrag | undefined;
  const press = (event: Event): void => {
    const down = event as PointerEvent;
    const mode = normalizeMode(host.selectionMode);
    // Touch keeps scrolling; a press on an item belongs to the item.
    if (
      !host.lassoSelection ||
      down.button !== 0 ||
      down.pointerType === 'touch'
    )
      return;
    if (mode !== 'multiple' && mode !== 'checkbox') return;
    const target = down.composedPath()[0] as Element;
    const items = target.closest<HTMLElement>('[part~="items"]');
    if (!items || target.closest('[data-war-row]')) return;
    down.preventDefault();
    drag?.handleCancel();
    drag = new LassoDrag(host, items, down);
  };
  return {
    hostConnected() {
      host.renderRoot.addEventListener('pointerdown', press);
    },
    hostDisconnected() {
      host.renderRoot.removeEventListener('pointerdown', press);
      drag?.handleCancel();
    },
  };
}
