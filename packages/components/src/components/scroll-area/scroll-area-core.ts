/** Pure scroll geometry and a small headless controller. No DOM writes besides scrolling. */

export type WarScrollAreaAxis = 'x' | 'y';

export interface WarScrollAreaThumb {
  /** Thumb length in pixels. */
  size: number;
  /** Distance of the thumb from the start of the track. */
  position: number;
}

export interface WarScrollAreaThumbInput {
  viewport: number;
  content: number;
  offset: number;
  track: number;
  minSize?: number;
  maxSize?: number;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export function thumbGeometry({
  viewport,
  content,
  offset,
  track,
  minSize = 24,
  maxSize = Infinity,
}: WarScrollAreaThumbInput): WarScrollAreaThumb {
  if (!(track > 0) || !(viewport > 0) || !(content > viewport))
    return { size: 0, position: 0 };
  const size = Math.min(
    track,
    clamp((viewport / content) * track, minSize, Math.max(minSize, maxSize)),
  );
  const ratio = clamp(offset / (content - viewport), 0, 1);
  return { size, position: ratio * (track - size) };
}

/** Scroll offset that puts the thumb start at `position`. */
export function offsetFromThumb(
  position: number,
  { viewport, content, track }: WarScrollAreaThumbInput,
  size: number,
): number {
  const free = track - size;
  if (!(free > 0)) return 0;
  return clamp(position / free, 0, 1) * Math.max(0, content - viewport);
}

export interface WarScrollAreaControllerState {
  top: number;
  left: number;
  maxTop: number;
  maxLeft: number;
  progressX: number;
  progressY: number;
  thumbX: WarScrollAreaThumb;
  thumbY: WarScrollAreaThumb;
  dragging: WarScrollAreaAxis | null;
}

export interface WarScrollAreaControllerOptions {
  viewport: HTMLElement;
  /** Track length per axis; defaults to the viewport length. */
  track?: (axis: WarScrollAreaAxis) => number;
  minThumbSize?: number;
  maxThumbSize?: number;
}

export interface WarScrollAreaController {
  getState(): WarScrollAreaControllerState;
  startDrag(axis: WarScrollAreaAxis, pointer: number): void;
  moveDrag(pointer: number): void;
  endDrag(): void;
  /** `left` is measured from the inline start in both directions. */
  scrollTo(options: { top?: number; left?: number }): void;
  subscribe(
    listener: (state: WarScrollAreaControllerState) => void,
  ): () => void;
  destroy(): void;
}

export const isRtl = (node: Element): boolean =>
  node.ownerDocument.defaultView?.getComputedStyle?.(node).direction === 'rtl';

type DragSession = { axis: WarScrollAreaAxis; pointer: number; thumb: number };

/** Builds geometry input readers, state snapshot, and imperative scroll mutators. */
function createControllerReader(options: WarScrollAreaControllerOptions, listeners: Set<(state: WarScrollAreaControllerState) => void>, getDragging: () => WarScrollAreaAxis | null) {
  const { viewport } = options;
  const input = (axis: WarScrollAreaAxis): WarScrollAreaThumbInput => {
    const y = axis === 'y';
    const size = y ? viewport.clientHeight : viewport.clientWidth;
    return {
      viewport: size,
      content: y ? viewport.scrollHeight : viewport.scrollWidth,
      offset: Math.abs(y ? viewport.scrollTop : viewport.scrollLeft),
      track: options.track?.(axis) ?? size,
      minSize: options.minThumbSize,
      maxSize: options.maxThumbSize,
    };
  };
  const getState = (): WarScrollAreaControllerState => {
    const x = input('x');
    const y = input('y');
    const maxLeft = Math.max(0, x.content - x.viewport);
    const maxTop = Math.max(0, y.content - y.viewport);
    return {
      top: y.offset,
      left: x.offset,
      maxTop,
      maxLeft,
      progressX: maxLeft ? clamp(x.offset / maxLeft, 0, 1) : 0,
      progressY: maxTop ? clamp(y.offset / maxTop, 0, 1) : 0,
      thumbX: thumbGeometry(x),
      thumbY: thumbGeometry(y),
      dragging: getDragging(),
    };
  };
  const emit = () => {
    const state = getState();
    for (const listener of listeners) listener(state);
  };
  const scrollTo = ({ top, left }: { top?: number; left?: number }) => {
    if (top !== undefined) viewport.scrollTop = top;
    if (left !== undefined)
      viewport.scrollLeft = isRtl(viewport) ? -left : left;
    emit();
  };
  return { getState, emit, scrollTo };
}

/** Creates thumb pointer-drag lifecycle handlers bound to viewport scroll state. */
function createControllerDragHandlers(options: WarScrollAreaControllerOptions, getState: () => WarScrollAreaControllerState, scrollTo: WarScrollAreaController['scrollTo'], emit: () => void, stateRef: { drag: DragSession | undefined }): Pick<WarScrollAreaController, 'startDrag' | 'moveDrag' | 'endDrag'> {
  const { viewport } = options;
  const input = (axis: WarScrollAreaAxis): WarScrollAreaThumbInput => {
    const y = axis === 'y';
    const size = y ? viewport.clientHeight : viewport.clientWidth;
    return {
      viewport: size,
      content: y ? viewport.scrollHeight : viewport.scrollWidth,
      offset: Math.abs(y ? viewport.scrollTop : viewport.scrollLeft),
      track: options.track?.(axis) ?? size,
      minSize: options.minThumbSize,
      maxSize: options.maxThumbSize,
    };
  };
  return {
    startDrag(axis, pointer) {
      const state = getState();
      stateRef.drag = {
        axis,
        pointer,
        thumb: (axis === 'y' ? state.thumbY : state.thumbX).position,
      };
      emit();
    },
    moveDrag(pointer) {
      const { drag } = stateRef; if (!drag) return;
      const data = input(drag.axis);
      const sign = drag.axis === 'x' && isRtl(viewport) ? -1 : 1;
      const offset = offsetFromThumb(
        drag.thumb + (pointer - drag.pointer) * sign,
        data,
        thumbGeometry(data).size,
      );
      scrollTo(drag.axis === 'y' ? { top: offset } : { left: offset });
    },
    endDrag() {
      stateRef.drag = undefined;
      emit();
    },
  };
}

export function createScrollAreaController(options: WarScrollAreaControllerOptions): WarScrollAreaController {
  const { viewport } = options;
  const listeners = new Set<(state: WarScrollAreaControllerState) => void>();
  const stateRef: { drag: DragSession | undefined } = { drag: undefined };
  const { getState, emit, scrollTo } = createControllerReader(options, listeners, () => stateRef.drag?.axis ?? null);
  const dragHandlers = createControllerDragHandlers(options, getState, scrollTo, emit, stateRef);
  viewport.addEventListener('scroll', emit, { passive: true });
  return {
    getState,
    scrollTo,
    ...dragHandlers,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    destroy() { listeners.clear(); stateRef.drag = undefined; viewport.removeEventListener('scroll', emit); },
  };
}
