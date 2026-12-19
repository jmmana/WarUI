import {
  nearestDetent,
  parseSnapPoints,
  resist,
  resolveDetents,
  settleDetent,
  velocityOf,
  type WarBottomSheetSnapPoint,
} from './sheet-geometry.js';

export interface BottomSheetControllerOptions {
  /** The element that moves. */
  surface: HTMLElement;
  /** The element that starts a drag; defaults to the surface. */
  handle?: HTMLElement;
  snapPoints: string | readonly (string | number | WarBottomSheetSnapPoint)[];
  /** Height percentages resolve against; defaults to the parent height. */
  available?: () => number;
  initial?: string;
  dismissible?: boolean;
  onSettle?: (id: string, height: number) => void;
  onDismiss?: () => void;
}

export interface BottomSheetController {
  readonly snapPoint: string;
  readonly getHeight: number;
  getSnapTo(id: string): boolean;
  destroy(): void;
}

/**
 * Headless drag and detent behavior for custom markup: no styles, no shadow
 * DOM. The surface only receives `height` and `transition` through CSSOM.
 */
interface ControllerState {
  current: string;
  height: number;
  frame: number;
  drag: { pointer: number; y: number; from: number; samples: { time: number; height: number }[] } | null;
}

/** Creates detent resolution, painting, and snapTo helpers for a headless controller. */
function createControllerSnapHelpers(surface: HTMLElement, view: Window | null, options: BottomSheetControllerOptions, points: WarBottomSheetSnapPoint[], state: ControllerState) {
  const detents = () => resolveDetents(points, { available: options.available?.() ?? (surface.parentElement?.clientHeight || view?.innerHeight || 0) });
  const reduced = () => view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
  const paint = (value: number, animate: boolean) => {
    state.height = value;
    surface.style.transition = animate && !reduced() ? 'height 220ms ease' : 'none';
    surface.style.height = `${value}px`;
  };
  const snapTo = (id: string): boolean => {
    const target = detents().find((detent) => detent.id === id);
    if (!target || target.disabled) return false;
    state.current = id;
    paint(target.height, true);
    options.onSettle?.(id, target.height);
    return true;
  };
  return { detents, paint, snapTo };
}

/** Creates the pointerup/pointercancel settle handler for a headless controller. */
function createControllerUpHandler(view: Window | null, options: BottomSheetControllerOptions, state: ControllerState, detents: () => ReturnType<typeof resolveDetents>, snapTo: (id: string) => boolean) {
  const up = (event: PointerEvent) => {
    if (!state.drag || event.pointerId !== state.drag.pointer) return;
    view?.cancelAnimationFrame(state.frame);
    const { samples } = state.drag;
    state.drag = null;
    if (event.type === 'pointercancel') {
      snapTo(state.current);
      return;
    }
    const target = settleDetent({
      getDetents: detents(),
      start: state.current,
      height: state.height,
      velocity: velocityOf(samples, event.timeStamp),
      dismissible: options.dismissible !== false && !!options.onDismiss,
    });
    if (target === null) options.onDismiss?.();
    else snapTo(target);
  };

  return up;
}

/** Creates pointerdown, pointermove, and pointerup handlers for the headless bottom sheet controller. */
function createControllerDragHandlers(handle: HTMLElement, view: Window | null, options: BottomSheetControllerOptions, state: ControllerState, detents: () => ReturnType<typeof resolveDetents>, paint: (value: number, animate: boolean) => void, snapTo: (id: string) => boolean) {
  const down = (event: PointerEvent) => {
    if (state.drag || event.button !== 0) return;
    handle.setPointerCapture?.(event.pointerId);
    state.drag = {
      pointer: event.pointerId,
      y: event.clientY,
      from: state.height,
      samples: [],
    };
  };
  const move = (event: PointerEvent) => {
    if (!state.drag || event.pointerId !== state.drag.pointer) return;
    const all = detents();
    const next = resist(
      state.drag.from + state.drag.y - event.clientY,
      options.dismissible === false ? all[0]!.height : 0,
      all.at(-1)!.height,
    );
    state.drag.samples.push({ time: event.timeStamp, height: next });
    view?.cancelAnimationFrame(state.frame);
    state.height = next;
    state.frame = view?.requestAnimationFrame(() => paint(next, false)) ?? 0;
  };
  const up = createControllerUpHandler(view, options, state, detents, snapTo);
  return { down, move, up };
}

export function createBottomSheetController(options: BottomSheetControllerOptions): BottomSheetController {
  const { surface } = options;
  const handle = options.handle ?? surface;
  const view = surface.ownerDocument.defaultView;
  const points = parseSnapPoints(options.snapPoints);
  const state: ControllerState = { current: options.initial ?? points[0]?.id ?? 'content', height: 0, frame: 0, drag: null };
  const { detents, paint, snapTo } = createControllerSnapHelpers(surface, view, options, points, state);
  const { down, move, up } = createControllerDragHandlers(handle, view, options, state, detents, paint, snapTo);
  handle.addEventListener('pointerdown', down);
  handle.addEventListener('pointermove', move);
  handle.addEventListener('pointerup', up);
  handle.addEventListener('pointercancel', up);
  handle.style.touchAction = 'none';
  const initial =
    detents().find((detent) => detent.id === state.current) ??
    nearestDetent(detents(), 0);
  if (initial) {
    state.current = initial.id;
    paint(initial.height, false);
  }

  return {
    get snapPoint() {
      return state.current;
    },
    get getHeight() {
      return state.height;
    },
    getSnapTo: snapTo,
    destroy() {
      view?.cancelAnimationFrame(state.frame);
      state.drag = null;
      handle.removeEventListener('pointerdown', down);
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
    },
  };
}
