/** Lazy part of `war-bar-chart`: how the chart gives way to little space. */
import { html, nothing } from 'lit';

export type WarBarChartChrome =
  'toolbar' | 'legend' | 'dataLabels' | 'valueTitle' | 'categoryTitle' | 'grid';

export interface WarBarChartResponsive {
  resizeStrategy?: 'immediate' | 'raf' | 'debounce' | 'throttle';
  resizeDelay?: number;
  breakpoints?: { name: string; maxWidth: number }[];
  breakpointSource?: 'container' | 'viewport';
  /** Elements leave in `hidePriority` order while the plot is smaller. */
  minPlotSize?: { width?: number; height?: number };
  hidePriority?: WarBarChartChrome[];
  neverHide?: WarBarChartChrome[];
  /** Categories that keep their label when labels are thinned. */
  pinnedLabels?: string[];
  density?: 'compact' | 'normal' | 'touch' | 'auto';
  /** Tooltip pinned to the bottom of the chart on narrow widths. */
  tooltipSheetBelow?: number;
  /** Fold the smallest categories into one bar when they do not fit. */
  aggregate?: { minBand: number; label?: string };
  fallback?: {
    below: number;
    mode?: 'table' | 'summary';
    render?: (rows: { category: string; total: number }[]) => unknown;
  };
  /** Size used until the container has been measured. */
  initialSize?: { width: number; height?: number };
  /** Freeze the width after this many growing resizes within a second. */
  maxIterations?: number;
  /** Lists the hidden elements and the reason under the chart. */
  debug?: boolean;
  /** Tick count per 60px of plot height. */
  autoTicks?: boolean;
}

export interface WarBarChartLayoutState {
  width: number;
  height: number;
  breakpoint: string;
  density: 'compact' | 'normal' | 'touch';
  hidden: { element: WarBarChartChrome; reason: string }[];
  fallback: boolean;
}

export interface AdaptHost extends HTMLElement {
  responsive: WarBarChartResponsive | undefined;
  emit(name: string, detail: unknown): boolean;
  requestUpdate(): void;
}

const order: WarBarChartChrome[] = [
  'toolbar',
  'categoryTitle',
  'valueTitle',
  'legend',
  'dataLabels',
  'grid',
];
/** Pixels each element takes from the plot, roughly. */
const cost: Record<WarBarChartChrome, [number, number]> = {
  toolbar: [0, 34],
  legend: [0, 28],
  dataLabels: [0, 14],
  valueTitle: [18, 0],
  categoryTitle: [0, 18],
  grid: [0, 0],
};

/** Which elements to hide for a chart of this size. */
export function hideForSpace(
  width: number,
  height: number,
  options: WarBarChartResponsive,
): WarBarChartLayoutState['hidden'] {
  const { minPlotSize } = options;
  if (!minPlotSize) return [];
  let w = width - 48;
  let h = height - 40;
  for (const [dw, dh] of Object.values(cost)) {
    w -= dw;
    h -= dh;
  }
  const hidden: WarBarChartLayoutState['hidden'] = [];
  for (const element of options.hidePriority ?? order) {
    const reasons = [
      minPlotSize.width && w < minPlotSize.width
        ? `plot width ${w} < ${minPlotSize.width}`
        : '',
      minPlotSize.height && h < minPlotSize.height
        ? `plot height ${h} < ${minPlotSize.height}`
        : '',
    ].filter(Boolean);
    if (!reasons.length) break;
    if (options.neverHide?.includes(element)) continue;
    hidden.push({ element, reason: reasons.join(', ') });
    w += cost[element][0];
    h += cost[element][1];
  }
  return hidden;
}

export class AdaptController {
  private timer?: ReturnType<typeof setTimeout>;
  private frame?: number;
  private last = 0;
  private resizing = false;
  private grows: number[] = [];
  private previous = 0;
  private suspended = false;
  private held?: () => void;
  private reported = '';
  private point = '';
  state: WarBarChartLayoutState = {
    width: 0,
    height: 0,
    breakpoint: '',
    density: 'normal',
    hidden: [],
    fallback: false,
  };

  constructor(private host: AdaptHost) {}

  private get options(): WarBarChartResponsive {
    return this.host.responsive ?? {};
  }

  /** Decides when a measured width reaches the layout. */
  resize(width: number, commit: () => void): void {
    const { resizeStrategy = 'immediate', maxIterations } = this.options;
    if (maxIterations) {
      const now = Date.now();
      this.grows = this.grows.filter((at) => now - at < 1000);
      if (width > this.previous) this.grows.push(now);
      this.previous = width;
      if (this.grows.length > maxIterations) {
        this.host.emit('layout-loop', { width, iterations: maxIterations });
        return;
      }
    }
    const run = () => {
      this.last = Date.now();
      this.resizing = false;
      commit();
      this.host.emit('resize-end', { width });
    };
    if (this.suspended) {
      this.held = run;
      return;
    }
    if (!this.resizing) {
      this.resizing = true;
      this.host.emit('resize-start', { width });
    }
    clearTimeout(this.timer);
    const delay = this.options.resizeDelay ?? 150;
    if (resizeStrategy === 'raf') {
      if (this.frame) cancelAnimationFrame(this.frame);
      this.frame = requestAnimationFrame(run);
    } else if (resizeStrategy === 'debounce')
      this.timer = setTimeout(run, delay);
    else if (resizeStrategy === 'throttle')
      this.timer = setTimeout(
        run,
        Math.max(0, delay - (Date.now() - this.last)),
      );
    else run();
  }

  suspend(): void {
    this.suspended = true;
  }

  resume(): void {
    this.suspended = false;
    this.held?.();
    this.held = undefined;
  }

  /** Computes the layout state for a render. */
  plan(width: number, height: number): WarBarChartLayoutState {
    const options = this.options;
    const source =
      options.breakpointSource === 'viewport' ? window.innerWidth : width;
    const breakpoint =
      [...(options.breakpoints ?? [])]
        .sort((a, b) => a.maxWidth - b.maxWidth)
        .find((b) => source <= b.maxWidth)?.name ?? '';
    let density = options.density ?? 'normal';
    if (density === 'auto')
      density = globalThis.matchMedia?.('(pointer: coarse)').matches
        ? 'touch'
        : width < 360
          ? 'compact'
          : 'normal';
    this.state = {
      width,
      height,
      breakpoint,
      density,
      hidden: hideForSpace(width, height, options),
      fallback: Boolean(options.fallback && width < options.fallback.below),
    };
    return this.state;
  }

  hides(element: WarBarChartChrome): boolean {
    return this.state.hidden.some((h) => h.element === element);
  }

  /** Marks the host and emits changes. Called after renders. */
  rendered(): void {
    const { density, breakpoint, width } = this.state;
    this.host.dataset.density = density;
    this.host.toggleAttribute(
      'data-sheet',
      width < (this.options.tooltipSheetBelow ?? 0),
    );
    if (breakpoint !== this.point) {
      this.point = breakpoint;
      this.host.emit('breakpoint-change', { breakpoint, width });
    }
    const key = JSON.stringify(this.state);
    if (key === this.reported) return;
    this.reported = key;
    this.host.emit('layout-change', structuredClone(this.state));
  }

  /** Content shown instead of the plot when it would be unreadable. */
  fallback(rows: { category: string; total: number }[], label: string) {
    const options = this.options.fallback!;
    if (options.render) return options.render(rows);
    if (options.mode === 'summary') {
      const top = [...rows].sort((a, b) => b.total - a.total)[0];
      return html`<p class="fallback">
        ${label}: ${rows.length} categories. Largest ${top?.category}
        (${top?.total}).
      </p>`;
    }
    return html`<table class="fallback" part="data-table">
      <caption>
        ${label}
      </caption>
      ${rows.map(
        (row) =>
          html`<tr>
            <th scope="row">${row.category}</th>
            <td>${row.total}</td>
          </tr>`,
      )}
    </table>`;
  }

  overlay() {
    if (!this.options.debug) return nothing;
    const { width, height, density, hidden } = this.state;
    return html`<pre class="layout-debug">
chart ${width}×${height} · density ${density}
${hidden.map((h) => `${h.element} hidden: ${h.reason}`).join('\n') || 'nothing hidden'}</pre>`;
  }

  destroy(): void {
    clearTimeout(this.timer);
    if (this.frame) cancelAnimationFrame(this.frame);
  }
}
