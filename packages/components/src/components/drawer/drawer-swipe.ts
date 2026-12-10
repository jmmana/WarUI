/** Pointer gestures of `war-drawer`: swipe to close, to snap and to open. */

export type WarDrawerDragRegion = 'surface' | 'handle';

export interface WarDrawerSwipeDetail {
  pointerType: string;
  /** Pixels moved toward closing; negative when pulling the other way. */
  distance: number;
  /** `distance` as a share of the drawer size, from 0 to 1. */
  progress: number;
  /** Pixels per millisecond toward closing. */
  velocity: number;
}

export interface DrawerSwipeHost {
  readonly element: HTMLElement;
  readonly edge: 'left' | 'right' | 'top' | 'bottom';
  readonly region: WarDrawerDragRegion;
  readonly threshold: number;
  readonly flick: number;
  readonly snapSizes: number[];
  readonly snapIndex: number;
  panel(): HTMLElement | null;
  scrim(): HTMLElement | null;
  report(
    type: 'start' | 'move' | 'end' | 'cancel',
    detail: WarDrawerSwipeDetail,
  ): boolean;
  close(detail: WarDrawerSwipeDetail): void;
  snap(index: number): void;
  /** Pixels still to travel and the release velocity, before the drawer finishes moving. */
  settle?(remaining: number, velocity: number): void;
}

const SLOP = 8;
const SKIP =
  'input, textarea, select, [data-no-drag], [role="slider"], [role="separator"], [contenteditable]';

interface Gesture {
  id: number;
  type: string;
  x: number;
  y: number;
  size: number;
  claimed: boolean;
  samples: [number, number][];
}

export class DrawerSwipe {
  private gesture: Gesture | null = null;
  private latest = 0;
  private frame = 0;

  constructor(private readonly host: DrawerSwipeHost) {}

  private get vertical(): boolean {
    return this.host.edge === 'top' || this.host.edge === 'bottom';
  }

  private get sign(): number {
    return this.host.edge === 'left' || this.host.edge === 'top' ? -1 : 1;
  }

  private detail(distance: number): WarDrawerSwipeDetail {
    const gesture = this.gesture!;
    const samples = gesture.samples;
    const [lastTime, last] = samples[samples.length - 1] ?? [0, distance];
    const [firstTime, first] = samples[0] ?? [lastTime, last];
    return {
      pointerType: gesture.type,
      distance,
      progress: Math.max(0, Math.min(1, distance / (gesture.size || 1))),
      velocity:
        lastTime > firstTime ? (last - first) / (lastTime - firstTime) : 0,
    };
  }

  private distance(event: PointerEvent): number {
    const gesture = this.gesture!;
    const delta = this.vertical
      ? event.clientY - gesture.y
      : event.clientX - gesture.x;
    return delta * this.sign;
  }

  down(event: PointerEvent): void {
    if (this.gesture || event.button > 0) return;
    const path = event.composedPath();
    const own = path.indexOf(this.host.element);
    let handle = false;
    for (const node of path.slice(0, own < 0 ? path.length : own)) {
      if (!(node instanceof Element)) continue;
      // A nested drawer keeps its own gestures.
      if (node.localName === this.host.element.localName) return;
      if (node.matches(SKIP)) return;
      if (node.matches('.grabber, header, [data-drag-handle]')) handle = true;
    }
    if (this.host.region === 'handle' && !handle) return;
    const panel = this.host.panel();
    if (!panel) return;
    const body = panel.querySelector('.body');
    // A scrolled sheet scrolls back first; only then does it drag.
    if (this.vertical && !handle && body) {
      const room =
        this.host.edge === 'bottom'
          ? body.scrollTop
          : body.scrollHeight - body.clientHeight - body.scrollTop;
      if (room > 0) return;
    }
    this.gesture = {
      id: event.pointerId,
      type: event.pointerType || 'mouse',
      x: event.clientX,
      y: event.clientY,
      size: this.vertical ? panel.offsetHeight : panel.offsetWidth,
      claimed: false,
      samples: [],
    };
  }

  move(event: PointerEvent): void {
    const gesture = this.gesture;
    if (!gesture || event.pointerId !== gesture.id) return;
    const distance = this.distance(event);
    if (!gesture.claimed) {
      const dx = Math.abs(event.clientX - gesture.x);
      const dy = Math.abs(event.clientY - gesture.y);
      if (Math.max(dx, dy) < SLOP) return;
      // Axis lock: a mostly crosswise movement is a scroll, not a swipe.
      if (
        (this.vertical ? dx > dy : dy > dx) ||
        !this.host.report('start', this.detail(distance))
      ) {
        this.gesture = null;
        return;
      }
      gesture.claimed = true;
      this.host.panel()?.setPointerCapture?.(event.pointerId);
    }
    event.preventDefault();
    gesture.samples.push([event.timeStamp, distance]);
    while (
      gesture.samples.length > 2 &&
      event.timeStamp - gesture.samples[0]![0] > 100
    )
      gesture.samples.shift();
    // One paint per frame, whatever the pointer rate.
    this.latest = distance;
    this.frame ||= requestAnimationFrame(() => {
      this.frame = 0;
      if (this.gesture) this.paint(this.latest);
    });
    this.host.report('move', this.detail(distance));
  }

  up(event: PointerEvent): void {
    const gesture = this.gesture;
    if (!gesture || event.pointerId !== gesture.id) return;
    if (!gesture.claimed) {
      this.gesture = null;
      return;
    }
    const detail = this.detail(this.distance(event));
    const { threshold, flick, snapSizes } = this.host;
    this.clear();
    this.gesture = null;
    this.host.report('end', detail);
    if (snapSizes.length) {
      const size = gesture.size - detail.distance;
      if (size < snapSizes[0]! * (1 - threshold)) {
        this.host.close(detail);
        return;
      }
      const fast = Math.abs(detail.velocity);
      const step = detail.velocity > 0 ? -1 : 1;
      if (fast > flick * 3) this.host.snap(step < 0 ? 0 : snapSizes.length - 1);
      else if (fast > flick) this.host.snap(this.host.snapIndex + step);
      else
        this.host.snap(
          snapSizes.reduce(
            (best, snap, i) =>
              Math.abs(snap - size) < Math.abs(snapSizes[best]! - size)
                ? i
                : best,
            0,
          ),
        );
      return;
    }
    const flung = detail.velocity > flick && detail.distance > 0;
    const returned = detail.velocity < -flick;
    const closing = !returned && (flung || detail.progress > threshold);
    this.host.settle?.(
      closing ? gesture.size - detail.distance : Math.max(detail.distance, 0),
      detail.velocity,
    );
    if (closing) this.host.close(detail);
  }

  /** Drop the gesture and put the drawer back. */
  cancel(): void {
    const gesture = this.gesture;
    if (!gesture) return;
    const detail = this.detail(0);
    this.clear();
    this.gesture = null;
    if (gesture.claimed) this.host.report('cancel', detail);
  }

  private paint(distance: number): void {
    const panel = this.host.panel();
    if (!panel) return;
    panel.style.transition = 'none';
    // Pulling past the open position resists.
    const offset = distance < 0 ? -Math.sqrt(-distance) * 3 : distance;
    const value = `${offset * this.sign}px`;
    panel.style.translate = this.vertical ? `0 ${value}` : `${value} 0`;
    const scrim = this.host.scrim();
    if (scrim) {
      scrim.style.transition = 'none';
      const size = this.gesture!.size || 1;
      scrim.style.opacity = String(1 - Math.max(0, distance) / size);
    }
  }

  private clear(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    for (const element of [this.host.panel(), this.host.scrim()]) {
      element?.style.removeProperty('transition');
      element?.style.removeProperty('translate');
      element?.style.removeProperty('opacity');
    }
  }
}
