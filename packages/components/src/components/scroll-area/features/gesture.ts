import type { WarScrollArea } from '../war-scroll-area.js';
import { startAutoScroll } from './motion.js';

interface Gesture {
  id: number;
  x: number;
  y: number;
  lastX: number;
  lastY: number;
  vx: number;
  vy: number;
  moved: boolean;
  pull: boolean;
}

type Internals = Pick<
  WarScrollArea,
  | 'locked'
  | 'momentum'
  | 'dragToScroll'
  | 'pullToRefresh'
  | 'refreshing'
  | 'getScrollState'
  | 'dragThreshold'
  | 'pullThreshold'
  | 'scrollBy'
  | 'completeRefresh'
  | 'friction'
  | 'orientation'
  | 'autoScrollOnDrag'
  | 'autoScrollZone'
  | 'autoScrollSpeed'
  | 'ownerDocument'
> & {
  inertia: number;
  direction: string;
  pull: string;
  gesture: Gesture | undefined;
  viewport: HTMLElement | null;
  cancelAuto(): void;
  text: { release: string; pull: string; refreshing: string };
  reducedMotion: boolean;
  shift(pixels: number): void;
  emit(name: string, detail: unknown): void;
};

const capture = (node: HTMLElement, pointer: number) => {
  try {
    node.setPointerCapture?.(pointer);
  } catch {
    /* the pointer already ended */
  }
};

/** Drag to scroll, momentum, pull to refresh and auto-scroll while dragging. */
export function pointerDown(host: WarScrollArea, event: PointerEvent): void {
  const self = host as unknown as Internals;
  if (event.button > 0 || self.locked) return;
  const touch = event.pointerType === 'touch';
  const drag =
    (self.dragToScroll && !touch) || (touch && self.momentum !== 'native');
  const pull =
    self.pullToRefresh && !self.refreshing && self.getScrollState().atTop;
  if (!drag && !pull) return;
  self.gesture = {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    lastX: event.clientX,
    lastY: event.clientY,
    vx: 0,
    vy: 0,
    moved: false,
    pull,
  };
}

export function pointerMove(host: WarScrollArea, event: PointerEvent): void {
  const self = host as unknown as Internals;
  if (self.autoScrollOnDrag && event.buttons) edgeScroll(self, event);
  const g = self.gesture;
  if (!g || event.pointerId !== g.id) return;
  const dy = event.clientY - g.y;
  if (!g.moved && Math.hypot(event.clientX - g.x, dy) < self.dragThreshold)
    return;
  if (!g.moved) capture(event.currentTarget as HTMLElement, event.pointerId);
  g.moved = true;
  if (g.pull && dy > 0) {
    event.preventDefault();
    self.shift(Math.min(dy, self.pullThreshold * 1.5));
    self.pull = dy >= self.pullThreshold ? self.text.release : self.text.pull;
    return;
  }
  g.vx = g.lastX - event.clientX;
  g.vy = g.lastY - event.clientY;
  g.lastX = event.clientX;
  g.lastY = event.clientY;
  const sign = self.direction === 'rtl' ? -1 : 1;
  self.scrollBy({ left: g.vx * sign, top: g.vy, behavior: 'instant' });
}

export function pointerUp(host: WarScrollArea, event: PointerEvent): void {
  const self = host as unknown as Internals;
  const g = self.gesture;
  if (!g || event.pointerId !== g.id) return;
  self.gesture = undefined;
  if (!g.moved) return;
  if (g.pull && event.clientY - g.y > 0) {
    if (event.clientY - g.y >= self.pullThreshold) {
      self.refreshing = true;
      self.pull = self.text.refreshing;
      self.shift(self.pullThreshold / 2);
      self.emit('refresh', null);
    } else self.completeRefresh();
    return;
  }
  if (self.momentum === 'none' || self.reducedMotion) return;
  const view = self.ownerDocument.defaultView!;
  const sign = self.direction === 'rtl' ? -1 : 1;
  let { vx, vy } = g;
  const step = () => {
    vx *= self.friction;
    vy *= self.friction;
    if (Math.abs(vx) < 0.5 && Math.abs(vy) < 0.5) return;
    self.scrollBy({ left: vx * sign, top: vy, behavior: 'instant' });
    self.inertia = view.requestAnimationFrame(step);
  };
  self.inertia = view.requestAnimationFrame(step);
}

function edgeScroll(
  self: Internals,
  event: { clientX: number; clientY: number },
): void {
  const box = self.viewport!.getBoundingClientRect();
  const zone = self.autoScrollZone;
  const speed = self.autoScrollSpeed;
  const along = (at: number, start: number, end: number) =>
    at < start + zone ? -speed : at > end - zone ? speed : 0;
  const x =
    self.orientation === 'vertical'
      ? 0
      : along(event.clientX, box.left, box.right) *
        (self.direction === 'rtl' ? -1 : 1);
  const y =
    self.orientation === 'horizontal'
      ? 0
      : along(event.clientY, box.top, box.bottom);
  if (x || y) startAutoScroll(self as unknown as WarScrollArea, x, y);
  else self.cancelAuto();
}

export function dragOver(host: WarScrollArea, event: DragEvent): void {
  const self = host as unknown as Internals;
  if (self.autoScrollOnDrag) edgeScroll(self, event);
}
