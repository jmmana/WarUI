import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { type TemplateResult, nothing, html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { type ReorderHost, type Gesture, fire, gestures, rowEl, hitTest, installed, isSorted, keyOfRow, type Key, type Item, itemLabel, moveItem } from './reorder-hit-test.js';
import { mark, finish } from './reorder-indicator.js';

function beginDrag(host: ReorderHost, gesture: Gesture): void {
  const item = host.getItemByKey?.(gesture.key);
  if (!fire(host, 'drag-start', { key: gesture.key, item }, true)) {
    gestures.delete(host);
    return;
  }
  gesture.keys = dataViewFeatures.dragKeys?.(host as never, gesture.key) ?? [
    gesture.key,
  ];
  gesture.dragging = true;
  dataViewFeatures.zonesActivate?.(host);
  dataViewFeatures.showDragPreview?.(
    host as never,
    gesture.keys,
    gesture.lastX,
    gesture.lastY,
  );
  host.style.setProperty('user-select', 'none');
  rowEl(host, gesture.key)?.setAttribute('data-dragging', '');
}


/** Re-runs hit-testing at the last pointer position (after a scroll). */
export function retarget(host: ReorderHost): void {
  const gesture = gestures.get(host);
  if (!gesture?.dragging) return;
  const previous = gesture.target;
  gesture.target = hitTest(host, gesture.lastX, gesture.lastY);
  mark(host, gesture.target, previous);
}


function install(host: ReorderHost): void {
  if (installed.has(host)) return;
  const move = computeMove(host);
  const up = (event: PointerEvent): void => {
    const g = gestures.get(host);
    if (g) g.copy = event.ctrlKey || event.altKey;
    if (gestures.get(host)?.pointerId === event.pointerId) finish(host, true);
  };
  const cancel = computeCancel(host);
  const live =
    <T extends Event>(fn: (event: T) => void) =>
    (event: T): void => {
      if (host.isConnected) fn(event);
      else {
        window.removeEventListener('pointermove', moveW);
        window.removeEventListener('pointerup', upW);
        window.removeEventListener('pointercancel', cancelW);
      }
    };
  const moveW = live(move) as EventListener;
  const upW = live(up) as EventListener;
  const cancelW = live(cancel) as EventListener;
  window.addEventListener('pointermove', moveW);
  window.addEventListener('pointerup', upW);
  window.addEventListener('pointercancel', cancelW);
  host.addEventListener(
    'keydown',
    (event) => {
      if (dataViewFeatures.transferKeydown?.(host, event)) return;
      dataViewFeatures.reorderKeydown?.(host, event);
    },
    { capture: true },
  );
  host.addEventListener('focusout', (event) =>
    dataViewFeatures.reorderFocusOut?.(host, event),
  );
  host.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && gestures.get(host)?.dragging)
      finish(host, false);
  });
}


/** Computes cancel for install. */
function computeCancel(host: ReorderHost) {
  const cancel = (event: PointerEvent): void => {
    if (gestures.get(host)?.pointerId === event.pointerId) finish(host, false);
  };
  host.addEventListener('pointerdown', (event) => {
    if (!host.reorderable || isSorted(host) || event.button > 0) return;
    const path = event.composedPath() as HTMLElement[];
    const row = path.find(
      (el) => el instanceof HTMLElement && el.matches('[data-war-row][data-key]')
    );
    if (!row) return;
    const mode = host.reorderOptions?.dragHandle ?? 'handle';
    const grip = mode === 'item'
      ? true
      : path.some(
        (el) => el instanceof HTMLElement &&
          el.matches(mode === 'handle' ? '[part="drag-handle"]' : mode)
      );
    if (!grip) return;
    const key = keyOfRow(host, row);
    if (key === undefined) return;
    if (dataViewFeatures.isLocked?.(host, key)) return;
    const gesture: Gesture = {
      key,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dragging: false,
      lastX: event.clientX,
      lastY: event.clientY,
      keys: [key],
    };
    gestures.set(host, gesture);
    if (event.pointerType === 'touch')
      gesture.timer = setTimeout(() => {
        gesture.timer = undefined;
        beginDrag(host, gesture);
      }, host.reorderOptions?.touchLongPress ?? 300);
  });
  return cancel;
}

/** Computes move for install. */
function computeMove(host: ReorderHost) {
  installed.add(host);
  const move = (event: PointerEvent): void => {
    const gesture = gestures.get(host);
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    const threshold = host.reorderOptions?.dragStartThreshold ?? 4;
    const far = Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) >
      threshold;
    if (!gesture.dragging) {
      if (!far) return;
      if (gesture.timer !== undefined) {
        // Touch moved before the long press: it is a scroll, not a drag.
        finish(host, false);
        return;
      }
      beginDrag(host, gesture);
      if (!gesture.dragging) return;
    }
    event.preventDefault();
    gesture.lastX = event.clientX;
    gesture.lastY = event.clientY;
    dataViewFeatures.moveDragPreview?.(host, event.clientX, event.clientY);
    dataViewFeatures.autoScroll?.(host, event.clientX, event.clientY);
    const previous = gesture.target;
    const over = dataViewFeatures.hostAt?.(host, event.clientX, event.clientY) ?? host;
    if (gesture.targetHost && gesture.targetHost !== over) {
      mark(gesture.targetHost);
      gesture.targetHost.removeAttribute('data-drop-effect');
    }
    gesture.targetHost = over;
    dataViewFeatures.zoneOver?.(host, event.clientX, event.clientY);
    gesture.copy = event.ctrlKey || event.altKey;
    gesture.target =
      hitTest(over, event.clientX, event.clientY, host) ??
      (over === host ? undefined : dataViewFeatures.emptyTarget?.(host, over));
    if (over !== host) {
      const effect = dataViewFeatures.effectFor?.(host, gesture.copy) ?? 'move';
      over.setAttribute('data-drop-effect', effect);
    }
    mark(over, gesture.target, previous);
  };
  return move;
}

export function renderReorderHandle(
  host: ReorderHost,
  key: Key,
  item: Item,
): TemplateResult | typeof nothing {
  if (!host.reorderable) return nothing;
  install(host);
  dataViewFeatures.registerGroup?.(host);
  dataViewFeatures.renderZoneMenu?.(host);
  if ((host.reorderOptions?.dragHandle ?? 'handle') !== 'handle')
    return nothing;
  const sorted = isSorted(host);
  const label = itemLabel(item, key);
  return html`<button
    type="button"
    part="drag-handle"
    aria-label=${`Reorder ${label}`}
    ?disabled=${sorted}
    aria-disabled=${ifDefined(dataViewFeatures.isLocked?.(host as never, key) ? 'true' : undefined)}
    title=${sorted ? 'Reordering is disabled while the view is sorted' : ''}
  >
    ⋮⋮
  </button>`;
}


registerDataViewFeatures({
  moveItem: moveItem,
  retarget: retarget,
  renderReorderHandle: renderReorderHandle,
});
