/** Resizing a step with one of its eight handles. */
import type { ResizeHandle } from '@warlockcode/warui-core/diagram/transform';
import type { WorkflowBounds } from '@warlockcode/warui-core/workflow-designer/types';
import type { EditingController } from './editing-controller.js';
import { getRects } from './move-commands.js';
import { handlePointer } from './pointer-gesture.js';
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
  const x = at.clientX - from.clientX;
  const y = at.clientY - from.clientY;
  // Back within the threshold of the press is back to the start.
  if (Math.hypot(x, y) <= (host.options.dragThreshold ?? 4)) return start;
  const by = { x: x / zoom, y: y / zoom };
  return computeResized(start, side, by, host.options, {
    isAspectKept: at.shiftKey || Boolean(host.options.keepAspectRatio),
    isFromCenter: at.altKey || Boolean(host.options.resizeFromCenter),
    isFree: false,
  });
}

/** Keeps the new box; one that did not change ends with no edit. */
function applyResized(
  editing: EditingController,
  host: WarWorkflowDesigner,
  id: string,
  start: WorkflowBounds,
  box: WorkflowBounds,
): void {
  const keys = ['x', 'y', 'width', 'height'] as const;
  if (keys.some((key) => box[key] !== start[key]))
    applySize(editing, host, id, box);
  else host.notify('resize-end', getSizeDetail(id, start));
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
  let box = start;

  handlePointer(host, event, {
    kind: 'resize',
    id,
    begin: () => host.notify('resize-start', getSizeDetail(id, start)),
    move: (at) => {
      box = computeAt(host, start, side, event, at, zoom);
      host.ui.resized = { id, box };
      host.notify('resize', getSizeDetail(id, box));
    },
    drop: () => applyResized(editing, host, id, start, box),
    clear: () => (host.ui.resized = null),
  });
  return true;
}
