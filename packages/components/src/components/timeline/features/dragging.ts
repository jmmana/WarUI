/** Pointer gestures of the timeline; loads with draggable, resizable, creatable, range-select or pan. */
import { DAY } from '../timeline-core.js';
import type { TimelineHost } from '../timeline-host.js';

/** Time under the pointer on the canvas. */
export function computePointerTime(host: TimelineHost, event: PointerEvent, canvas: Element): number {
  const box = canvas.getBoundingClientRect();
  const [from] = host.extent(host.visible());
  const offset =
    host.orientation === 'horizontal'
      ? host.direction === 'rtl'
        ? box.right - event.clientX
        : event.clientX - box.left
      : event.clientY - box.top;
  return from + (offset / host.pxPerDay) * DAY;
}

/** Starts a move, resize, create, range or pan gesture. */
export function handlePointerDown(host: TimelineHost, event: PointerEvent) {
  if (event.button > 0) return;
  const path = event.composedPath() as HTMLElement[];
  const find = (name: string) =>
    path.find((n) => n.getAttribute?.('part')?.split(' ').includes(name));
  const node = path.find((n) => n.dataset?.['id']);
  const canvas = find('canvas');
  const id = node?.dataset['id'] ?? '';
  let mode: 'move' | 'resize' | 'create' | 'range' | 'pan' | undefined;
  if (host.scaled && node && find('handle') && host.resizable)
    mode = 'resize';
  else if (host.scaled && node && host.draggable) mode = 'move';
  else if (host.scaled && !node && canvas && host.creatable) mode = 'create';
  else if (host.scaled && !node && canvas && host.rangeSelect) mode = 'range';
  else if (!node && host.pan && event.pointerType !== 'touch') mode = 'pan';
  if (!mode) return;
  if (mode !== 'move') event.preventDefault();
  host.drag = {
    id,
    mode,
    x: event.clientX,
    y: event.clientY,
    from: canvas ? computePointerTime(host, event, canvas) : 0,
    delta: 0,
    pointer: event.pointerId,
  };
}

/** Follows the gesture and draws its preview. */
export function handlePointerMove(host: TimelineHost, event: PointerEvent) {
  const drag = host.drag;
  if (!drag || drag.pointer !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (drag.mode === 'pan') {
    const box = host.scroller!;
    box.scrollLeft -= dx;
    box.scrollTop -= dy;
    drag.x = event.clientX;
    drag.y = event.clientY;
    return;
  }
  const along =
    host.orientation === 'horizontal'
      ? dx * (host.direction === 'rtl' ? -1 : 1)
      : dy;
  drag.delta = (along / host.pxPerDay) * DAY;
  if (Math.abs(along) > 4) {
    try {
      host.scroller?.setPointerCapture?.(event.pointerId);
    } catch {
      // The pointer is already gone.
    }
    host.preview = {
      id: drag.id,
      mode: drag.mode,
      from: drag.from,
      delta: drag.delta,
    };
  }
}

/** Applies what the gesture did. */
export function handlePointerUp(host: TimelineHost) {
  const drag = host.drag;
  const moved = host.preview;
  host.drag = undefined;
  host.preview = undefined;
  if (!drag || !moved) return;
  const delta = host.snapMs(drag.delta);
  if (drag.mode === 'move' && delta) host.move(drag.id, delta);
  else if (drag.mode === 'resize' && delta) host.resize(drag.id, delta);
  else if (drag.mode === 'create' || drag.mode === 'range') {
    const a = drag.from;
    const b = a + drag.delta;
    const start = new Date(host.snapMs(Math.min(a, b))).toISOString();
    const end = new Date(host.snapMs(Math.max(a, b))).toISOString();
    if (drag.mode === 'create')
      host.addEvent({ title: host.text.newEvent, start, end });
    else {
      host.range = { start, end };
      host.record('range-select', host.range);
    }
  }
}
