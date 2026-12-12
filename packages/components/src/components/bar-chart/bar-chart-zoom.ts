/** Category viewport of `war-bar-chart`: window math, gestures and controls. */
import { html, nothing } from 'lit';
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
}

export class ZoomController {
  private past: WarBarChartViewport[] = [];
  private future: WarBarChartViewport[] = [];
  private pointers = new Map<number, { x: number; y: number }>();
  private from?: { at: number; view: WarBarChartViewport; gap: number };
  private hinted = -Infinity;
  /** Selection rectangle of a drag-to-zoom, as plot shares. */
  brush?: [number, number];
  /** True right after a drag, so the click that follows is ignored. */
  dragged = false;

  constructor(private host: ZoomHost) {}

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

  /** Share of the plot under the pointer along the category axis. */
  private share(event: { clientX: number; clientY: number }, node: Element) {
    const box = node.getBoundingClientRect();
    const along = this.host.horizontalBars
      ? (event.clientY - box.top) / (box.height || 1)
      : (event.clientX - box.left) / (box.width || 1);
    const share = Number.isFinite(along)
      ? Math.max(0, Math.min(1, along))
      : 0.5;
    return this.flipped ? 1 - share : share;
  }

  wheel = (event: WheelEvent): void => {
    if (!this.enabled || this.host.zoom?.wheel === false) return;
    const modifier = this.host.zoom?.wheelModifier ?? 'ctrl';
    const held =
      modifier === 'none' ||
      (modifier === 'ctrl'
        ? event.ctrlKey || event.metaKey
        : modifier === 'alt'
          ? event.altKey
          : event.shiftKey);
    if (!held) {
      if (Date.now() - this.hinted > 5000) {
        this.hinted = Date.now();
        this.host.announce('zoomHint');
      }
      return;
    }
    event.preventDefault();
    const speed = this.host.zoom?.speed ?? 0.2;
    const anchor =
      this.host.zoom?.anchor === 'center'
        ? 0.5
        : this.share(event, event.currentTarget as Element);
    this.by(event.deltaY > 0 ? 1 + speed : 1 - speed, anchor);
  };

  down = (event: PointerEvent): void => {
    if (!this.enabled) return;
    this.dragged = false;
    this.pointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    const node = event.currentTarget as Element;
    const [a, b] = [...this.pointers.values()];
    this.from = {
      at: this.share(event, node),
      view: this.view,
      gap: a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0,
    };
  };

  move = (event: PointerEvent): void => {
    if (!this.from || !this.pointers.has(event.pointerId)) return;
    const node = event.currentTarget as Element;
    this.pointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    const { view, at, gap } = this.from;
    const span = view.end - view.start;
    const [a, b] = [...this.pointers.values()];
    if (a && b && gap) {
      const now = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      this.dragged = true;
      this.set(
        zoomViewport(
          view,
          gap / now,
          0.5,
          this.host.total,
          this.host.zoom ?? {},
        ),
      );
      return;
    }
    const share = this.share(event, node);
    const box = node.getBoundingClientRect();
    const size = this.host.horizontalBars ? box.height : box.width;
    if (!this.dragged && Math.abs(share - at) * size < 4) return;
    this.dragged = true;
    node.setPointerCapture?.(event.pointerId);
    if (this.host.zoom?.drag === 'brush') {
      this.brush = [Math.min(at, share), Math.max(at, share)];
      this.host.requestUpdate();
    } else {
      const start = view.start - (share - at) * span;
      this.set({ start, end: start + span }, false);
    }
  };

  up = (event: PointerEvent): void => {
    this.pointers.delete(event.pointerId);
    if (this.brush && this.from) {
      const { view } = this.from;
      const span = view.end - view.start;
      const start = view.start + Math.floor(this.brush[0] * span);
      const end = view.start + Math.ceil(this.brush[1] * span);
      this.brush = undefined;
      if (end - start >= (this.host.zoom?.minSpan ?? 1))
        this.set({ start, end });
      this.host.requestUpdate();
    }
    this.from = undefined;
  };

  /** Escape drops a brush in progress. */
  cancel(): void {
    this.brush = undefined;
    this.from = undefined;
    this.host.requestUpdate();
  }

  key = (event: KeyboardEvent): void => {
    if (!this.enabled) return;
    if (event.key === '+' || event.key === '=') this.by(0.8);
    else if (event.key === '-') this.by(1.25);
    else if (event.key === '0') this.reset();
    else if (event.key === 'PageDown')
      this.pan(this.view.end - this.view.start);
    else if (event.key === 'PageUp') this.pan(this.view.start - this.view.end);
    else if (event.key === 'Escape') this.cancel();
    else return;
    event.preventDefault();
  };

  /** Scrollbar and range navigator under the plot. */
  render(totals: number[], label: (key: string) => string) {
    const zoom = this.host.zoom;
    if (!this.enabled || (!zoom?.scrollbar && !zoom?.navigator)) return nothing;
    const { start, end } = this.view;
    const total = Math.max(1, this.host.total);
    const seek = (event: PointerEvent) => {
      if (event.type === 'pointermove' && !event.buttons) return;
      const node = event.currentTarget as HTMLElement;
      node.setPointerCapture?.(event.pointerId);
      const box = node.getBoundingClientRect();
      let at = ((event.clientX - box.left) / (box.width || 1)) * total;
      if (this.flipped) at = total - at;
      const half = (end - start) / 2;
      this.set({ start: at - half, end: at + half }, false);
    };
    const max = Math.max(1, ...totals.map(Math.abs));
    return html`<div
      class="track ${zoom.navigator ? 'navigator' : ''}"
      role="scrollbar"
      tabindex="0"
      aria-label=${label('scrollbar')}
      aria-orientation="horizontal"
      aria-valuemin="0"
      aria-valuemax=${total - (end - start)}
      aria-valuenow=${start}
      @pointerdown=${seek}
      @pointermove=${seek}
      @keydown=${(event: KeyboardEvent) => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (!step) return;
        event.preventDefault();
        this.pan(this.flipped ? -step : step);
      }}
    >
      ${
        zoom.navigator
          ? totals.map(
              (value) =>
                html`<i
                  class="mini"
                  style="block-size:${(Math.abs(value) / max) * 100}%"
                ></i>`,
            )
          : nothing
      }
      <span
        class="thumb"
        style="inset-inline-start:${(start / total) * 100}%;inline-size:${
          ((end - start) / total) * 100
        }%"
      ></span>
    </div>`;
  }
}
