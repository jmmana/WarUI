/** Resize mode: `r` starts it, the arrows resize and Escape leaves. */
import type { EditingController } from './editing-controller.js';
import { getRects } from './move-commands.js';
import { applySize, isResizable } from './resize-commands.js';
import { computeResized } from './resize-geometry.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

const ARROWS: Readonly<Record<string, readonly ['e' | 's', number, number]>> = {
  ArrowRight: ['e', 1, 0],
  ArrowLeft: ['e', -1, 0],
  ArrowDown: ['s', 0, 1],
  ArrowUp: ['s', 0, -1],
};

/** Resizes by one step and says the new size. */
function applyStep(
  host: WarWorkflowDesigner,
  editing: EditingController,
  id: string,
  event: KeyboardEvent,
): void {
  const [side, x, y] = ARROWS[event.key]!;
  const step = host.options.resizeStep ?? 10;
  const start = getRects(host).get(id)!;
  const by = { x: x * step, y: y * step };
  const box = computeResized(start, side, by, host.options, {
    isAspectKept: event.shiftKey || Boolean(host.options.keepAspectRatio),
    isFromCenter: event.altKey || Boolean(host.options.resizeFromCenter),
    isFree: true,
  });
  if (box.width !== start.width || box.height !== start.height)
    applySize(editing, host, id, box, `resize:${id}`);
  editing.say('workflowSize', {
    width: Math.round(box.width),
    height: Math.round(box.height),
  });
}

/** True when the key belongs to the resize mode. */
export function handleResizeKey(
  host: WarWorkflowDesigner,
  editing: EditingController,
  event: KeyboardEvent,
): boolean {
  if (event.ctrlKey || event.metaKey) return false;
  const [id] = host.selectedIds;
  const current = host.ui.resizing;
  if (current !== null && current !== id) host.ui.resizing = null;
  const isMode = host.ui.resizing !== null;
  const isToggle = event.key === 'r' && !event.altKey;
  if (isToggle && host.selectedIds.length === 1 && isResizable(host, id!)) {
    host.ui.resizing = isMode ? null : id!;
    editing.say(isMode ? 'workflowResizeEnd' : 'workflowResizeStart');
  } else if (!isMode) return false;
  // The step may have been locked, or resizing switched off, during the mode.
  else if (!isResizable(host, id!)) {
    host.ui.resizing = null;
    editing.say('workflowResizeEnd');
  } else if (event.key === 'Escape' || event.key === 'Enter') {
    host.ui.resizing = null;
    editing.say('workflowResizeEnd');
  } else if (ARROWS[event.key]) applyStep(host, editing, id!, event);
  else return false;
  event.preventDefault();
  event.stopImmediatePropagation();
  return true;
}
