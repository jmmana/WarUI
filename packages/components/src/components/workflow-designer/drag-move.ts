/** Dragging a card to another place; a short press stays a click. */
import { getSelected } from './selection-state.js';
import type { EditingController } from './editing-controller.js';
import { applyOffset } from './move-commands.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

/** How far the pointer goes before a press is a drag. */
const THRESHOLD = 4;

type Canvas = HTMLElement & { viewport: { zoom: number } };

/** The step a press may drag: its card, but not its buttons or fields. */
function getDragged(host: WarWorkflowDesigner, event: PointerEvent) {
  if (event.button !== 0 || host.isLocked) return undefined;
  if (event.shiftKey || event.ctrlKey || event.metaKey) return undefined;
  for (const node of event.composedPath()) {
    const element = node as HTMLElement;
    if (element.matches?.('button, input, textarea')) return undefined;
    if (element.matches?.('.card:not(.missing)')) return element.dataset.place;
  }
  return undefined;
}

/** Follows one press until the pointer is released or the drag is dropped. */
function openDrag(
  host: WarWorkflowDesigner,
  editing: EditingController,
  id: string,
  start: PointerEvent,
): () => void {
  const view = host.ownerDocument.defaultView!;
  const zoom =
    host.renderRoot.querySelector<Canvas>('war-diagram')?.viewport.zoom || 1;
  const selected = getSelected(host);
  const ids = selected.includes(id) ? host.selectedIds : [id];
  let isDragging = false;
  const move = (event: PointerEvent) => {
    const x = event.clientX - start.clientX;
    const y = event.clientY - start.clientY;
    isDragging ||= Math.hypot(x, y) > THRESHOLD;
    if (isDragging) host.ui.drag = { ids, x: x / zoom, y: y / zoom };
  };
  const close = () => {
    view.removeEventListener('pointermove', move);
    view.removeEventListener('pointerup', release);
    view.removeEventListener('pointercancel', close);
    host.ui.drag = null;
    // The click that ends a drag selects nothing.
    if (isDragging) {
      const swallow = (event: Event) => event.stopPropagation();
      view.addEventListener('click', swallow, { capture: true, once: true });
      view.setTimeout(() => view.removeEventListener('click', swallow, true));
    }
  };
  const release = () => {
    const { drag } = host.ui;
    close();
    if (drag) applyOffset(editing, host, drag.ids, drag);
  };
  view.addEventListener('pointermove', move);
  view.addEventListener('pointerup', release);
  view.addEventListener('pointercancel', close);
  return close;
}

/** Starts and cancels the drags of one designer. */
export function createDragHandlers(
  host: WarWorkflowDesigner,
  editing: EditingController,
) {
  let close: (() => void) | undefined;
  return {
    press(event: PointerEvent): void {
      const id = getDragged(host, event);
      if (id !== undefined) close = openDrag(host, editing, id, event);
    },
    /** Drops the drag in progress; false when there is none. */
    cancel(): boolean {
      if (!host.ui.drag) return false;
      close?.();
      return true;
    },
  };
}
