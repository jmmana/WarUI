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
  readonly height: number;
  snapTo(id: string): boolean;
  destroy(): void;
}

/**
 * Headless drag and detent behavior for custom markup: no styles, no shadow
 * DOM. The surface only receives `height` and `transition` through CSSOM.
 */
export function createBottomSheetController(
  options: BottomSheetControllerOptions,
): BottomSheetController {
  const { surface } = options;
  const handle = options.handle ?? surface;
  const view = surface.ownerDocument.defaultView;
  const points = parseSnapPoints(options.snapPoints);
  const detents = () =>
    resolveDetents(points, {
      available:
        options.available?.() ??
        (surface.parentElement?.clientHeight || view?.innerHeight || 0),
    });
  let current = options.initial ?? points[0]?.id ?? 'content';
  let height = 0;
  let frame = 0;
  let drag: {
    pointer: number;
    y: number;
    from: number;
    samples: { time: number; height: number }[];
  } | null = null;

  const reduced = () =>
    view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
  const paint = (value: number, animate: boolean) => {
    height = value;
    surface.style.transition =
      animate && !reduced() ? 'height 220ms ease' : 'none';
    surface.style.height = `${value}px`;
  };
  const snapTo = (id: string): boolean => {
    const target = detents().find((detent) => detent.id === id);
    if (!target || target.disabled) return false;
    current = id;
    paint(target.height, true);
    options.onSettle?.(id, target.height);
    return true;
  };

  const down = (event: PointerEvent) => {
    if (drag || event.button !== 0) return;
    handle.setPointerCapture?.(event.pointerId);
    drag = {
      pointer: event.pointerId,
      y: event.clientY,
      from: height,
      samples: [],
    };
  };
  const move = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.pointer) return;
    const all = detents();
    const next = resist(
      drag.from + drag.y - event.clientY,
      options.dismissible === false ? all[0]!.height : 0,
      all.at(-1)!.height,
    );
    drag.samples.push({ time: event.timeStamp, height: next });
    view?.cancelAnimationFrame(frame);
    height = next;
    frame = view?.requestAnimationFrame(() => paint(next, false)) ?? 0;
  };
  const up = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.pointer) return;
    view?.cancelAnimationFrame(frame);
    const { samples } = drag;
    drag = null;
    if (event.type === 'pointercancel') {
      snapTo(current);
      return;
    }
    const target = settleDetent({
      detents: detents(),
      start: current,
      height,
      velocity: velocityOf(samples, event.timeStamp),
      dismissible: options.dismissible !== false && !!options.onDismiss,
    });
    if (target === null) options.onDismiss?.();
    else snapTo(target);
  };

  handle.addEventListener('pointerdown', down);
  handle.addEventListener('pointermove', move);
  handle.addEventListener('pointerup', up);
  handle.addEventListener('pointercancel', up);
  handle.style.touchAction = 'none';
  const initial =
    detents().find((detent) => detent.id === current) ??
    nearestDetent(detents(), 0);
  if (initial) {
    current = initial.id;
    paint(initial.height, false);
  }

  return {
    get snapPoint() {
      return current;
    },
    get height() {
      return height;
    },
    snapTo,
    destroy() {
      view?.cancelAnimationFrame(frame);
      drag = null;
      handle.removeEventListener('pointerdown', down);
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
    },
  };
}
