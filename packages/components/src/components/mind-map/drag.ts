/** Moves a topic by dragging it onto another one. */
import { findTopic } from '@warlockcode/warui-core/mind-map/tree';
import type { EditingController } from './editing-controller.js';
import type { MindMapBase } from './mind-map-base.js';

const THRESHOLD = 6;

interface Drop {
  element: HTMLElement;
  zone: 'before' | 'after' | 'child';
}

/** The topic under the pointer and which part of it. */
function getDrop(
  host: MindMapBase,
  id: string,
  event: PointerEvent,
): Drop | undefined {
  const root = host.shadowRoot!;
  const element = root
    .elementFromPoint(event.clientX, event.clientY)
    ?.closest<HTMLElement>('.topic');
  const target = element && findTopic(host.root, element.dataset.id!);
  const own = findTopic(host.root, id);
  if (!target || !own || findTopic(own.topic, target.topic.id))
    return undefined;
  if (!target.parent) return { element, zone: 'child' };
  const rect = element.getBoundingClientRect();
  const across =
    element.dataset.side === 'down'
      ? (event.clientX - rect.left) / rect.width
      : (event.clientY - rect.top) / rect.height;
  const zone = across < 0.25 ? 'before' : across > 0.75 ? 'after' : 'child';
  return { element, zone };
}

/** Moves the topic to where it was dropped. */
function applyDrop(
  editing: EditingController,
  host: MindMapBase,
  id: string,
  drop: Drop,
): void {
  const target = findTopic(host.root, drop.element.dataset.id!)!;
  if (drop.zone === 'child') return editing.move(id, target.topic.id);
  const siblings = target.parent!.children!.filter((topic) => topic.id !== id);
  let index = siblings.indexOf(target.topic);
  // A mirrored top-down map lists its children from right to left.
  const mirrored =
    drop.element.dataset.side === 'down' &&
    getComputedStyle(host).direction === 'rtl';
  if ((drop.zone === 'after') !== mirrored) index++;
  editing.move(id, target.parent!.id, index);
}

/** Escape ends the drag without moving anything. */
function createEscape(stop: (event: Event) => void) {
  return (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    stop(event);
  };
}

/** Follows the pointer from a press on a topic until it is released. */
export function handleTopicDrag(
  editing: EditingController,
  host: MindMapBase,
  id: string,
  target: Element,
  down: PointerEvent,
  isHeld = false,
): void {
  if (down.button !== 0 || host.ui.editingId) return;
  const source = target.closest<HTMLElement>('.topic')!;
  let isDragging = isHeld;
  if (isHeld) source.classList.add('dragging');
  let drop: Drop | undefined;
  const mark = (next: Drop | undefined) => {
    delete drop?.element.dataset.drop;
    drop = next;
    if (drop) drop.element.dataset.drop = drop.zone;
  };
  const move = (event: PointerEvent) => {
    // Released while the code was loading.
    if (!event.buttons) return stop(event);
    const dx = event.clientX - down.clientX;
    const dy = event.clientY - down.clientY;
    if (!isDragging && Math.hypot(dx, dy) < THRESHOLD) return;
    isDragging = true;
    source.classList.add('dragging');
    source.style.translate = `${dx / host.canvas.zoom}px ${dy / host.canvas.zoom}px`;
    mark(getDrop(host, id, event));
  };
  const stop = (event: Event) => {
    const found = drop;
    mark(undefined);
    source.classList.remove('dragging');
    source.style.translate = '';
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', stop);
    window.removeEventListener('pointercancel', stop);
    window.removeEventListener('keydown', cancel, true);
    if (isDragging && found && event.type === 'pointerup')
      applyDrop(editing, host, id, found);
  };
  const cancel = createEscape(stop);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', stop);
  window.addEventListener('pointercancel', stop);
  window.addEventListener('keydown', cancel, true);
}
