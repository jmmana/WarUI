import type { Gesture, PickerEvents } from './context.js';

const TYPES = ['pointerdown', 'click', 'keydown', 'input', 'paste', 'compositionend'];

/** Classifies an event; a click with no detail (assistive tech, Enter) is keyboard. */
function computeSource(event: Event, last: Gesture | undefined): Gesture['source'] {
  if (event.type === 'keydown') return 'keyboard';
  if (event.type === 'click' && (event as MouseEvent).detail === 0) return 'keyboard';
  const pointer = (event as PointerEvent).pointerType;
  if (pointer) return pointer === 'touch' ? 'touch' : 'pointer';
  return last?.source ?? (event.type === 'click' || event.type === 'pointerdown' ? 'pointer' : 'keyboard');
}

/** Notes each gesture until the next task; returns the undo. */
export function syncGestures(ctx: PickerEvents): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const note = (event: Event): void => {
    const last = ctx.gesture;
    // The input of a key press belongs to that key press.
    if ((event.type === 'input' || event.type === 'paste') && last?.type === 'keydown') return;
    ctx.gesture = {
      source: computeSource(event, last),
      event,
      type: event.type,
      key: (event as KeyboardEvent).key,
      path: event.composedPath().filter((node): node is Element => node instanceof Element),
    };
    clearTimeout(timer);
    timer = setTimeout(() => (ctx.gesture = undefined));
  };
  for (const type of TYPES) ctx.host.addEventListener(type, note, true);
  return () => {
    clearTimeout(timer);
    for (const type of TYPES) ctx.host.removeEventListener(type, note, true);
  };
}

/** Whether the gesture is on an element that matches. */
export function isGestureOn(ctx: PickerEvents, selector: string): boolean {
  return !!ctx.gesture?.path.some((node) => node.matches(selector));
}
