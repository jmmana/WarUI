/**
 * Using the map (loaded at the first sign of use): keyboard, clicks, pan,
 * zoom, pinch and focus.
 */
import { findTopic } from '@warlockcode/warui-core/mind-map/tree';
import { getFeatureController } from '../../../base/features.js';
import type { MindMapBase } from '../mind-map-base.js';
import { handleNavigationKey } from '../navigation.js';
import { PointerView } from '../pointer.js';
import { updateFit, focusItem, updateZoom } from '../view-actions.js';

/** Creates the pan and pinch state of one map. */
export function createController(host: MindMapBase) {
  return Object.assign(new PointerView(host), { hostConnected: () => {} });
}

const getPointer = (host: MindMapBase) =>
  getFeatureController<PointerView>(host, 'interaction')!;

const getViewport = (host: MindMapBase) =>
  host.renderRoot.querySelector<HTMLElement>('.viewport')!;

const getId = (target: Element) =>
  target.closest<HTMLElement>('.topic')?.dataset.id;

/** A key on a topic: moving first, then editing. */
export function handleKey(
  host: MindMapBase,
  id: string,
  event: KeyboardEvent,
): void {
  if (!findTopic(host.root, id)) return;
  if (handleNavigationKey(host, id, event)) event.preventDefault();
  else if (host.isEditable)
    host.edit((editing) => {
      if (editing.handleKey(id, event)) event.preventDefault();
    });
}

/** The keys pressed while the code was on its way, in order. */
export async function applyQueuedKeys(host: MindMapBase): Promise<void> {
  const editing = host.isEditable ? await host.getEditing() : undefined;
  const { queue } = host.ui;
  while (queue.length) {
    const [pressedOn, event] = queue[0]!;
    const input = host.shadowRoot!.querySelector<HTMLInputElement>('.editor');
    const focused =
      host.shadowRoot!.activeElement?.closest<HTMLElement>('[role="treeitem"]')
        ?.dataset.id;
    if (host.ui.editingId && input) editing?.handleEditorKey(event, input);
    else handleKey(host, focused ?? pressedOn, event);
    await host.ui.pending;
    await host.updateComplete;
    queue.shift();
  }
}

/** Unfolds down to a topic, selects it, focuses it and shows it. */
export async function focusTopic(host: MindMapBase, id: string): Promise<void> {
  for (const topic of findTopic(host.root, id)?.ancestors ?? [])
    host.setCollapsed(topic.id, false);
  if (!findTopic(host.root, id)) return;
  host.select(id);
  await host.updateComplete;
  focusItem(host, id);
}

/** A click: folds with the toggle, else selects. */
export function handleClick(host: MindMapBase, target: Element): void {
  const id = getId(target);
  if (!id || target.closest('a, input')) return;
  host.ui.isArmed = true;
  if (target.closest('.toggle'))
    host.setCollapsed(id, !findTopic(host.root, id)!.topic.collapsed);
  void focusTopic(host, id);
}

/** A double click renames. */
export function handleDoubleClick(host: MindMapBase, target: Element): void {
  const id = getId(target);
  if (id && !target.closest('a, input, .toggle')) void host.startRename(id);
}

/**
 * A press on the background pans; on a topic it starts a drag. One finger
 * always pans, and picks a topic up only after a long press.
 */
export function handlePointerDown(
  host: MindMapBase,
  target: Element,
  event: PointerEvent,
): void {
  if (target.closest('a, input, .toggle')) return;
  const id = getId(target);
  const isMovable = Boolean(id) && host.isEditable && id !== host.root.id;
  const isTouch = event.pointerType === 'touch';
  const drag = () =>
    host.edit((editing) => editing.startDrag(id!, target, event, isTouch));
  if (id && !isTouch) {
    if (isMovable) drag();
    return;
  }
  const pointer = getPointer(host);
  pointer.start(getViewport(host), event);
  if (isMovable) pointer.watchLongPress(event, drag);
}

/** Zooms or pans with the wheel. */
export function handleWheel(host: MindMapBase, event: WheelEvent): void {
  getPointer(host).wheel(getViewport(host), event);
}

/** Shows the whole map. */
export function applyFit(host: MindMapBase): void {
  updateFit(host.canvas);
}

/** Zooms around the middle of the view. */
export function applyZoom(host: MindMapBase, factor: number): void {
  updateZoom(host.canvas, factor);
}
