/** Category viewport of `war-bar-chart`: window math, gestures and controls. */
import { nothing } from 'lit';
import type {
  WarBarChartViewport,
  WarBarChartZoom,
} from './bar-chart-types.js';

/** Keeps a window of whole categories inside `[0, total]` and the span limits. */
export function clampViewport(
  view: WarBarChartViewport,
  total: number,
  zoom: WarBarChartZoom = {},
): WarBarChartViewport {
  const max = Math.max(1, Math.min(total, zoom.maxSpan ?? total));
  const min = Math.min(max, Math.max(1, zoom.minSpan ?? 1));
  if (zoom.snap === false) {
    // Free viewport: fractions are kept; the chart draws the whole bars that cover it.
    const span = Math.min(max, Math.max(min, view.end - view.start || min));
    const start = Math.max(0, Math.min(total - span, view.start));
    return { start, end: start + span };
  }
  const mode = zoom.snapMode ?? 'nearest';
  const low =
    mode === 'outward'
      ? Math.floor
      : mode === 'inward'
        ? Math.ceil
        : Math.round;
  const high =
    mode === 'outward'
      ? Math.ceil
      : mode === 'inward'
        ? Math.floor
        : Math.round;
  const from = low(view.start);
  const to = high(view.end);
  const span = Math.min(max, Math.max(min, to - from || min));
  const start = Math.max(0, Math.min(total - span, from));
  return { start, end: start + span };
}

/** Grows (`factor` > 1) or shrinks the window keeping `anchor` (0 to 1) in place. */
export function zoomViewport(
  view: WarBarChartViewport,
  factor: number,
  anchor: number,
  total: number,
  zoom: WarBarChartZoom = {},
): WarBarChartViewport {
  const span = view.end - view.start;
  let next = Math.round(span * factor);
  if (next === span) next += factor > 1 ? 1 : -1;
  const start = view.start + (span - next) * anchor;
  return clampViewport({ start, end: start + next }, total, zoom);
}

/** The lazy pointer, key and scrollbar code, see `features/zoom.ts`. */
type ZoomParts = typeof import('./features/zoom.js');

export interface ZoomHost {
  zoom: WarBarChartZoom | undefined;
  viewport: WarBarChartViewport | undefined;
  readonly total: number;
  readonly horizontalBars: boolean;
  readonly mirrored: boolean;
  /** `categoryAxis.reverse`: the first category is drawn last. */
  readonly reversed?: boolean;
  announce(text: string): void;
  emit(name: string, detail: unknown): boolean;
  requestUpdate(): void;
  /** Undefined until the zoom feature has loaded. */
  parts(): ZoomParts | undefined;
}

export class ZoomController {
  private past: WarBarChartViewport[] = [];
  private future: WarBarChartViewport[] = [];
  /** Pointers down on the plot. */
  pointers = new Map<number, { x: number; y: number }>();
  /** Where the drag in progress started. */
  from?: { at: number; view: WarBarChartViewport; gap: number };
  /** Time of the last wheel hint. */
  hinted = -Infinity;
  /** Selection rectangle of a drag-to-zoom, as plot shares. */
  brush?: [number, number];
  /** True right after a drag, so the click that follows is ignored. */
  dragged = false;

  constructor(readonly host: ZoomHost) {}

  get enabled(): boolean {
    return Boolean(this.host.zoom?.enabled);
  }

  /** Window shown before any interaction. */
  get initial(): WarBarChartViewport {
    const { total, zoom = {} } = this.host;
    const span = Math.min(total, zoom.visibleCategories ?? total);
    const start = zoom.follow ? total - span : 0;
    return { start, end: start + span };
  }

  get view(): WarBarChartViewport {
    const own = this.host.viewport ?? this.initial;
    return clampViewport(own, this.host.total, this.host.zoom);
  }

  get changed(): boolean {
    const { start, end } = this.view;
    return start !== this.initial.start || end !== this.initial.end;
  }

  set(next: WarBarChartViewport, record = true): void {
    const previous = this.view;
    const view = clampViewport(next, this.host.total, this.host.zoom);
    if (view.start === previous.start && view.end === previous.end) return;
    if (record) {
      this.past.push(previous);
      this.future = [];
    }
    if (!this.host.zoom?.controlled) this.host.viewport = view;
    this.host.emit('viewport-change', { previous, viewport: view });
  }

  by(factor: number, anchor = 0.5): void {
    const { total, zoom } = this.host;
    this.set(zoomViewport(this.view, factor, anchor, total, zoom));
  }

  pan(categories: number): void {
    const { start, end } = this.view;
    this.set({ start: start + categories, end: end + categories });
  }

  reset(): void {
    this.set(this.initial);
  }

  back(): void {
    const view = this.past.pop();
    if (!view) return;
    this.future.push(this.view);
    this.set(view, false);
  }

  forward(): void {
    const view = this.future.pop();
    if (!view) return;
    this.past.push(this.view);
    this.set(view, false);
  }

  /** True when categories run against the screen's left-to-right (or top-to-bottom) order. */
  get flipped(): boolean {
    const text = this.host.mirrored && !this.host.horizontalBars;
    return text !== Boolean(this.host.reversed);
  }

  wheel = (event: WheelEvent): void => {
    this.host.parts()?.handleZoomWheel(this, event);
  };

  down = (event: PointerEvent): void => {
    this.host.parts()?.handleZoomPress(this, event);
  };

  move = (event: PointerEvent): void => {
    this.host.parts()?.applyZoomDrag(this, event);
  };

  up = (event: PointerEvent): void => {
    this.host.parts()?.handleZoomRelease(this, event);
  };

  /** Escape drops a brush in progress. */
  cancel(): void {
    this.brush = undefined;
    this.from = undefined;
    this.host.requestUpdate();
  }

  key = (event: KeyboardEvent): void => {
    this.host.parts()?.handleZoomKey(this, event);
  };

  /** Scrollbar and range navigator under the plot. */
  render(totals: number[], label: (key: string) => string) {
    return (
      this.host.parts()?.renderZoomTrack(this, this.host.zoom, this.host.total, totals, label) ??
      nothing
    );
  }
}
