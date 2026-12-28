/** Resizing a step with one of its eight handles. */
import type { ResizeHandle } from '@warlockcode/warui-core/diagram/transform';
import type { WorkflowBounds } from '@warlockcode/warui-core/workflow-designer/types';
import type { EditingController } from './editing-controller.js';
import { handleGestureEnd, setGesture } from './gesture.js';
import { getRects } from './move-commands.js';
import { getProjection } from './projection.js';
import { applySize, getSizeDetail, isResizable } from './resize-commands.js';
import { computeResized } from './resize-geometry.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

/** The handle under a press, with the step it belongs to. */
function getHandle(event: PointerEvent) {
  const path = event.composedPath() as HTMLElement[];
  const handle = path.find((node) => node.dataset?.handle);
  const card = path.find((node) => node.matches?.('.card'));
  return handle && card
    ? {
        id: card.dataset.place!,
        side: handle.dataset.handle as ResizeHandle,
      }
    : undefined;
}

/** The box for a pointer that went from `from` to `at`. */
function computeAt(
  host: WarWorkflowDesigner,
  start: WorkflowBounds,
  side: ResizeHandle,
  from: PointerEvent,
  at: PointerEvent,
  zoom: number,
): WorkflowBounds {
  const by = {
    x: (at.clientX - from.clientX) / zoom,
    y: (at.clientY - from.clientY) / zoom,
  };
  return computeResized(start, side, by, host.options, {
    isAspectKept: at.shiftKey || Boolean(host.options.keepAspectRatio),
    isFromCenter: at.altKey || Boolean(host.options.resizeFromCenter),
    isFree: false,
  });
}

/** Follows one pointer on a handle until it lifts or the resize is dropped. */
export function handleResizePress(
  host: WarWorkflowDesigner,
  editing: EditingController,
  event: PointerEvent,
): boolean {
  const handle = event.button === 0 ? getHandle(event) : undefined;
  if (!handle || !isResizable(host, handle.id)) return false;
  event.preventDefault();
  event.stopPropagation();
  const { id, side } = handle;
  const start = getRects(host).get(id)!;
  const zoom = getProjection(host.renderRoot)?.zoom ?? 1;
  const view = host.ownerDocument.defaultView!;
  let box: WorkflowBounds | undefined;

  const move = (at: PointerEvent) => {
    if (at.pointerId !== event.pointerId) return;
    box = computeAt(host, start, side, event, at, zoom);
    host.ui.resized = { id, box };
    host.notify('resize', getSizeDetail(id, box));
  };
  const close = () => {
    view.removeEventListener('pointermove', move);
    view.removeEventListener('pointerup', release);
    view.removeEventListener('pointercancel', abandon);
    view.removeEventListener('blur', abandon);
    host.ui.resized = null;
  };
  const abandon = () => {
    handleGestureEnd(host);
    close();
  };
  const release = (at: PointerEvent) => {
    if (at.pointerId !== event.pointerId) return;
    abandon();
    if (box && !host.isLocked) applySize(editing, host, id, box);
  };
  view.addEventListener('pointermove', move);
  view.addEventListener('pointerup', release);
  view.addEventListener('pointercancel', abandon);
  view.addEventListener('blur', abandon);
  setGesture(host, { kind: 'resize', ids: [id], close });
  host.notify('resize-start', getSizeDetail(id, start));
  return true;
}
