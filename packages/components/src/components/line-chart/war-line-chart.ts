import {
  html,
  nothing,
  svg,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  formatTick,
  niceDomain,
  resolveSeries,
  runs,
  seriesPath,
  type Domain,
  type LabelOptions,
  type LineColorAssignment,
  type LineCurve,
  type LineIssue,
  type LineMissing,
  type LinePaletteName,
  type LinePoint,
  type LineSeriesOptions,
  type Resolved,
  type ResolvedSeries,
} from './line-chart-core.js';
import { lineChartStyles } from './line-chart-styles.js';

export interface WarLineChartGrid {
  visible?: boolean;
  color?: string;
  width?: number;
  dash?: string;
  opacity?: number;
  layer?: 'below' | 'above';
}
export interface WarLineChartYAxis {
  min?: number;
  max?: number;
  includeZero?: boolean;
  tickCount?: number;
  labels?: LabelOptions;
  grid?: WarLineChartGrid;
}
export interface WarLineChartXAxis {
  categoryOrder?: 'data' | 'asc' | 'desc' | string[];
  /** `between` centres each point in its slot; `edge` puts the first point at the left edge and the last at the right. */
  placement?: 'between' | 'edge';
  labels?: {
    formatter?: (category: string, index: number) => unknown;
    /** Degrees; negative leans left, so the end of the label sits at its tick. */
    rotation?: number;
  };
  grid?: WarLineChartGrid;
}
export interface WarLineChartTooltip {
  mode?: 'shared' | 'none';
  valueFormatter?: (
    value: number,
    point: LinePoint,
    series: ResolvedSeries,
  ) => unknown;
  xFormatter?: (category: string, point: LinePoint | undefined) => unknown;
  /** Shown for a missing value; defaults to a dash. */
  placeholder?: string;
}
export interface WarLineChartAccessibility {
  enabled?: boolean;
  label?: string;
  labelledBy?: string;
  role?: string;
  keyboard?: { enabled?: boolean };
}
export interface WarLineChartAxis {
  id: string;
  type: 'linear' | 'category';
  getDomain(): [number, number] | string[];
}
export interface WarLineChartResizeDetail {
  oldSize: { width: number; height: number };
  size: { width: number; height: number };
}

export type WarLineChartSize = number | 'auto' | '100%';
export type WarLineChartSeries = LineSeriesOptions;
export type WarLineChartMissing = LineMissing;
export type WarLineChartCurve = LineCurve;
export type WarLineChartPalette = LinePaletteName;
export type WarLineChartColorAssignment = LineColorAssignment;
export type WarLineChartPoint = LinePoint;
export type WarLineChartIssue = LineIssue;
export type WarLineChartResolvedSeries = ResolvedSeries;
type Size = WarLineChartSize;
const DEFAULT_HEIGHT = 320;
const DEFAULT_WIDTH = 640;
const LEGEND_HEIGHT = 28;
const sizeConverter = {
  fromAttribute: (value: string | null): Size | undefined => {
    if (value === null) return undefined;
    const n = Number(value);
    return value.trim() !== '' && Number.isFinite(n)
      ? n
      : value === '100%'
        ? '100%'
        : 'auto';
  },
};
const jsonConverter = {
  fromAttribute: (value: string | null): unknown => {
    if (!value) return undefined;
    try {
      return JSON.parse(value);
    } catch {
      return undefined;
    }
  },
};
const DATA_KEYS = [
  'data',
  'series',
  'categoryKey',
  'valueKey',
  'xField',
  'yField',
  'missing',
  'curve',
  'markers',
  'palette',
  'colorAssignment',
  'xAxis',
];

/**
 * Line chart for one category field and one or more measure fields; takes the same data as `war-bar-chart`.
 * @tag war-line-chart
 *
 * @fires war-resize - The size changed; detail has `oldSize` and `size`.
 * @fires war-animation-start - Detail has `duration` (0 when animation is off).
 * @fires war-animation-end - Detail has `duration`.
 * @fires war-a11y-warning - Detail has `code` (`missing-name`).
 * @fires war-data-issue - Detail has `issues`.
 * @csspart svg - The drawing.
 * @csspart line - Each series line.
 * @csspart axis - The axis labels.
 * @csspart tooltip - The shared tooltip.
 * @csspart legend - The legend.
 */
export class WarLineChart extends WarElement {
  static override styles = [WarElement.styles, ...lineChartStyles];
  static override properties = {
    data: { attribute: false },
    series: { converter: jsonConverter },
    categoryKey: { attribute: 'category-key' },
    valueKey: { attribute: 'value-key' },
    xField: { attribute: 'x-field' },
    yField: { attribute: 'y-field' },
    missing: {},
    curve: {},
    markers: { converter: jsonConverter },
    palette: { reflect: true },
    colorAssignment: { attribute: 'color-assignment' },
    animation: {
      converter: {
        fromAttribute: (v: string | null) =>
          v === 'false' || v === 'off' ? false : v === null ? undefined : true,
      },
    },
    xAxis: { attribute: 'x-axis', converter: jsonConverter },
    yAxis: { attribute: 'y-axis', converter: jsonConverter },
    tooltip: { converter: jsonConverter },
    legend: {
      converter: {
        fromAttribute: (v: string | null) =>
          v === 'false' ? false : v === null ? undefined : true,
      },
    },
    width: { converter: sizeConverter },
    height: { converter: sizeConverter },
    autoResize: { attribute: 'auto-resize', type: Boolean },
    theme: { reflect: true },
    label: {},
    accessibility: { converter: jsonConverter },
    locale: {},
    measured: { state: true },
    active: { state: true },
  };

  /** Records: an array of objects. */
  declare data: unknown[];
  declare series: WarLineChartSeries[];
  declare categoryKey: string;
  declare valueKey: string;
  /** Alias of `categoryKey`. */
  declare xField: string | undefined;
  /** Alias of `valueKey`. */
  declare yField: string | undefined;
  /** How null and absent values draw: a gap, a bridge or zero. */
  declare missing: WarLineChartMissing;
  declare curve: WarLineChartCurve;
  declare markers: { visible?: boolean; size?: number } | undefined;
  declare palette: WarLineChartPalette;
  declare colorAssignment: WarLineChartColorAssignment;
  /** `false` or `{ enabled: false }` turns every animation off. */
  declare animation:
    boolean | { enabled?: boolean; duration?: number } | undefined;
  declare xAxis: WarLineChartXAxis | undefined;
  declare yAxis: WarLineChartYAxis | undefined;
  declare tooltip: WarLineChartTooltip | undefined;
  declare legend: boolean | { visible?: boolean } | undefined;
  /** Pixels, or `auto` / `100%` to follow the parent. */
  declare width: WarLineChartSize | undefined;
  declare height: WarLineChartSize | undefined;
  declare autoResize: boolean;
  declare theme: 'auto' | 'light' | 'dark';
  /** Accessible name. */
  declare label: string;
  declare accessibility: WarLineChartAccessibility | undefined;
  declare locale: string | undefined;
  declare private measured: { width: number; height: number };
  declare private active: number | undefined;

  private readonly localize = new LocalizeController(this);
  private resolved: Resolved = {
    categories: [],
    series: [],
    issues: [],
    parses: 0,
  };
  private version = 0;
  private observer: ResizeObserver | undefined;
  private warnedName = '';
  private shown = '';

  constructor() {
    super();
    this.data = [];
    this.series = [];
    this.categoryKey = 'category';
    this.valueKey = 'value';
    this.missing = 'gap';
    this.curve = 'linear';
    this.palette = 'default';
    this.colorAssignment = 'byIndex';
    this.autoResize = true;
    this.theme = 'auto';
    this.label = '';
    this.measured = { width: 0, height: 0 };
  }

  /** How many times the data was parsed since it last changed. */
  get parseCount(): number {
    return this.resolved.parses;
  }
  get categories(): readonly string[] {
    return this.resolved.categories;
  }
  get issues(): readonly LineIssue[] {
    return this.resolved.issues;
  }

  /** The axis `x` (categories) or `y` (the rendered domain). */
  getAxis(id: 'x' | 'y'): WarLineChartAxis {
    return id === 'x'
      ? { id, type: 'category', getDomain: () => [...this.resolved.categories] }
      : {
          id,
          type: 'linear',
          getDomain: () => {
            const d = this.domain();
            return [d.min, d.max];
          },
        };
  }

  // ---- options -------------------------------------------------------------

  private get animated(): boolean {
    const a = this.animation;
    return !(a === false || (typeof a === 'object' && a.enabled === false));
  }
  private get duration(): number {
    return typeof this.animation === 'object'
      ? (this.animation.duration ?? 600)
      : 600;
  }
  private get legendVisible(): boolean {
    const l = this.legend;
    return l === undefined
      ? true
      : typeof l === 'boolean'
        ? l
        : l.visible !== false;
  }
  private get tooltipMode(): 'shared' | 'none' {
    return this.tooltip?.mode ?? 'shared';
  }
  private get keyboard(): boolean {
    return (
      this.accessibility?.keyboard?.enabled !== false &&
      this.tooltipMode !== 'none'
    );
  }
  private get chartWidth(): number {
    return typeof this.width === 'number'
      ? this.width
      : this.measured.width || DEFAULT_WIDTH;
  }
  private get chartHeight(): number {
    if (typeof this.height === 'number') return this.height;
    if (this.height === '100%' && this.measured.height > 0)
      return this.measured.height;
    return DEFAULT_HEIGHT;
  }

  // ---- lifecycle -----------------------------------------------------------

  override willUpdate(changed: PropertyValues): void {
    if (!this.hasUpdated || DATA_KEYS.some((k) => changed.has(k))) {
      const m = this.markers ?? {};
      this.resolved = resolveSeries({
        data: Array.isArray(this.data) ? this.data : [],
        series: Array.isArray(this.series) ? this.series : [],
        categoryKey: this.xField ?? this.categoryKey,
        valueKey: this.yField ?? this.valueKey,
        missing: this.missing,
        curve: this.curve,
        markers: { visible: m.visible !== false, size: m.size ?? 6 },
        palette: this.palette,
        colorAssignment: this.colorAssignment,
        categoryOrder: this.xAxis?.categoryOrder ?? 'data',
        seriesName: (n) => this.localize.message('lineChartSeriesN', { n }),
      });
      this.version++;
      this.active = undefined;
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.observe();
  }

  override disconnectedCallback(): void {
    this.unobserve();
    super.disconnectedCallback();
  }

  private observe(): void {
    this.unobserve();
    if (!this.autoResize || typeof ResizeObserver === 'undefined') return;
    this.observer = new ResizeObserver((entries) => {
      const box = entries[entries.length - 1]?.contentRect;
      if (box) this.applySize(Math.round(box.width), Math.round(box.height));
    });
    this.observer.observe(this);
    // Re-enabling applies the current size without waiting for the next change.
    const now = this.getBoundingClientRect();
    if (now.width)
      this.applySize(Math.round(now.width), Math.round(now.height));
  }

  private unobserve(): void {
    this.observer?.disconnect();
    this.observer = undefined;
  }

  private applySize(width: number, height: number): void {
    const old = this.measured;
    if (width === old.width && height === old.height) return;
    this.measured = { width, height };
    this.emit<WarLineChartResizeDetail>('resize', {
      oldSize: old,
      size: { width, height },
    });
  }

  override updated(changed: PropertyValues): void {
    this.toggleAttribute('data-fill-height', this.height === '100%');
    if (this.theme === 'light' || this.theme === 'dark')
      this.setAttribute('data-war-theme', this.theme);
    else if (changed.has('theme')) this.removeAttribute('data-war-theme');
    if (
      changed.has('autoResize') &&
      this.hasUpdated &&
      changed.get('autoResize') !== undefined
    )
      this.observe();
    const dataChanged =
      DATA_KEYS.some((k) => changed.has(k)) || changed.size === 0;
    if (dataChanged) {
      const duration = this.animated ? this.duration : 0;
      this.emit('animation-start', { duration });
      if (duration === 0) this.emit('animation-end', { duration });
      else
        setTimeout(
          () => this.isConnected && this.emit('animation-end', { duration }),
          duration,
        );
      if (this.resolved.issues.length) {
        this.emit('data-issue', { issues: this.resolved.issues });
        for (const issue of this.resolved.issues)
          devWarn('war-line-chart', issue.message);
      }
    }
    const name = this.accessibleName();
    if (
      !name &&
      this.accessibility?.enabled !== false &&
      this.warnedName !== 'x'
    ) {
      this.warnedName = 'x';
      this.emit('a11y-warning', { code: 'missing-name' });
      devWarn(
        'war-line-chart',
        'set `label`, `title` or `accessibility.label` to name the chart.',
      );
    } else if (name) this.warnedName = '';
  }

  // ---- geometry ------------------------------------------------------------

  private domain(): Domain {
    const values: number[] = [];
    for (const s of this.resolved.series)
      if (s.visible)
        for (const p of s.points)
          if (p && p.value !== null) values.push(p.value);
    const y = this.yAxis ?? {};
    return niceDomain(values, {
      min: y.min,
      max: y.max,
      includeZero: y.includeZero,
      tickCount:
        y.tickCount ?? Math.max(2, Math.round((this.chartHeight - 80) / 48)),
    });
  }

  private yLabel(value: number, index: number, domain: Domain): string {
    return formatTick(
      value,
      index,
      domain.ticks,
      domain.step,
      this.locale ?? this.localize.locale,
      this.yAxis?.labels,
    );
  }

  private xLabel(category: string, index: number): string {
    const f = this.xAxis?.labels?.formatter;
    if (f) {
      try {
        return String(f(category, index));
      } catch {
        return category;
      }
    }
    return category;
  }

  private accessibleName(): string {
    const a = this.accessibility ?? {};
    if (a.label) return a.label;
    if (a.labelledBy) {
      const root = this.getRootNode() as Document | ShadowRoot;
      const text = a.labelledBy
        .split(/\s+/)
        .map((id) => root.getElementById?.(id)?.textContent?.trim() ?? '')
        .filter(Boolean)
        .join(' ');
      if (text) return text;
    }
    return this.title || this.label || '';
  }

  /** Shows the shared tooltip at a category index, or hides it. */
  setActive(index: number | undefined): void {
    this.active = index;
  }

  // ---- interaction ---------------------------------------------------------

  private plot = { left: 0, top: 0, width: 0, height: 0 };
  private indexAt(clientX: number, svgEl: SVGSVGElement): number | undefined {
    const n = this.resolved.categories.length;
    if (!n) return undefined;
    const box = svgEl.getBoundingClientRect();
    const scale = box.width ? this.chartWidth / box.width : 1;
    const x = (clientX - box.left) * scale - this.plot.left;
    const edge = this.xAxis?.placement === 'edge';
    const i =
      edge && n > 1
        ? Math.round((x / this.plot.width) * (n - 1))
        : Math.floor((x / this.plot.width) * n);
    return Math.max(0, Math.min(n - 1, i));
  }

  private onMove = (event: PointerEvent): void => {
    if (this.tooltipMode === 'none') return;
    this.active =
      this.indexAt(
        event.clientX,
        event.currentTarget as unknown as SVGSVGElement,
      ) ?? undefined;
  };
  private onLeave = (): void => {
    this.active = undefined;
  };
  private onKey = (event: KeyboardEvent): void => {
    if (!this.keyboard) return;
    const n = this.resolved.categories.length;
    if (!n) return;
    const rtl = this.direction === 'rtl';
    const cur = this.active ?? -1;
    let next: number | undefined;
    if (event.key === 'ArrowRight')
      next = Math.min(n - 1, cur + (rtl ? -1 : 1));
    else if (event.key === 'ArrowLeft')
      next = Math.max(0, (cur < 0 ? n : cur) + (rtl ? 1 : -1));
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = n - 1;
    else if (event.key === 'Escape') {
      this.active = undefined;
      return;
    } else return;
    event.preventDefault();
    this.active = Math.max(0, Math.min(n - 1, next));
  };

  // ---- rendering -----------------------------------------------------------

  private valueText(
    point: LinePoint | undefined,
    s: ResolvedSeries,
    domain: Domain,
  ): string {
    const placeholder = this.tooltip?.placeholder ?? '—';
    if (!point || point.raw === null) return placeholder;
    const f = this.tooltip?.valueFormatter;
    if (f) {
      try {
        return String(f(point.raw, point, s));
      } catch {
        /* fall back to the axis format */
      }
    }
    return this.yLabel(point.raw, 0, { ...domain, ticks: [point.raw] });
  }

  private gridLines(
    kind: 'x' | 'y',
    positions: number[],
    grid: WarLineChartGrid,
    p: { left: number; top: number; width: number; height: number },
  ): TemplateResult {
    const snap = (v: number) => Math.round(v - 0.5) + 0.5;
    const w = grid.width ?? 1;
    return svg`<g class="grid ${grid.layer === 'above' ? 'grid-above' : ''}" aria-hidden="true" data-grid=${kind}>
      ${positions.map((pos) => {
        const v = w % 2 ? snap(pos) : Math.round(pos);
        return kind === 'y'
          ? svg`<line class="grid-line" x1=${p.left} x2=${p.left + p.width} y1=${v} y2=${v} stroke=${grid.color ?? ''} stroke-width=${w} stroke-dasharray=${grid.dash ?? '4 4'} opacity=${grid.opacity ?? 1}></line>`
          : svg`<line class="grid-line" y1=${p.top} y2=${p.top + p.height} x1=${v} x2=${v} stroke=${grid.color ?? ''} stroke-width=${w} stroke-dasharray=${grid.dash ?? '4 4'} opacity=${grid.opacity ?? 1}></line>`;
      })}
    </g>`;
  }

  override render(): TemplateResult {
    const W = this.chartWidth;
    const showLegend = this.legendVisible && this.resolved.series.length > 0;
    const H = this.chartHeight - (showLegend ? LEGEND_HEIGHT : 0);
    const domain = this.domain();
    const cats = this.resolved.categories;
    const n = cats.length;
    const rot = this.xAxis?.labels?.rotation ?? 0;
    const yTexts = domain.ticks.map((t, i) => this.yLabel(t, i, domain));
    const xTexts = cats.map((c, i) => this.xLabel(c, i));
    const yLen = Math.max(0, ...yTexts.map((t) => t.length));
    const xLen = Math.max(0, ...xTexts.map((t) => t.length));
    const left = Math.max(36, Math.ceil(yLen * 6.6) + 14);
    const right = 16;
    const top = 12;
    const rad = (Math.abs(rot) * Math.PI) / 180;
    const bottom = 26 + (rot ? Math.ceil(xLen * 6.4 * Math.sin(rad)) : 0);
    const pw = Math.max(10, W - left - right);
    const ph = Math.max(10, H - top - bottom);
    this.plot = { left, top, width: pw, height: ph };
    const edge = this.xAxis?.placement === 'edge';
    const xAt = (i: number) =>
      edge
        ? n > 1
          ? left + (i * pw) / (n - 1)
          : left + pw / 2
        : left + ((i + 0.5) * pw) / Math.max(1, n);
    const yAt = (v: number) =>
      top + ((domain.max - v) / (domain.max - domain.min)) * ph;

    const yGrid = { visible: true, ...this.yAxis?.grid };
    const xGrid = { visible: false, ...this.xAxis?.grid };
    const gridY = yGrid.visible
      ? this.gridLines('y', domain.ticks.map(yAt), yGrid, this.plot)
      : nothing;
    const gridX = xGrid.visible
      ? this.gridLines(
          'x',
          cats.map((_, i) => xAt(i)),
          xGrid,
          this.plot,
        )
      : nothing;
    const above = yGrid.layer === 'above' || xGrid.layer === 'above';

    const slot = n ? pw / n : pw;
    const skip =
      rot === 0 ? Math.max(1, Math.ceil((xLen * 6.4 + 8) / slot)) : 1;
    const activeIdx =
      this.active !== undefined && this.active < n ? this.active : undefined;
    const interactive = this.tooltipMode !== 'none' || this.keyboard;
    const a11yOn = this.accessibility?.enabled !== false;
    const name =
      this.accessibleName() || this.localize.message('lineChartNoName');
    const role = this.accessibility?.role ?? (interactive ? 'group' : 'img');
    const visible = this.resolved.series.filter((s) => s.visible);
    const live =
      activeIdx !== undefined ? this.liveText(activeIdx, domain) : '';

    const lines = this.resolved.series.map((s) => {
      if (!s.visible) return nothing;
      const pts = s.points.map((p) =>
        p && p.value !== null ? { x: xAt(p.index), y: yAt(p.value) } : null,
      );
      const d = seriesPath(runs(pts, s.missing === 'connect'), s.curve);
      const marks = s.markers.visible
        ? s.points
            .filter((p): p is LinePoint => !!p && p.raw !== null)
            .map(
              (p) =>
                svg`<circle class="marker" part="marker" cx=${xAt(p.index)} cy=${yAt(p.raw!)} r=${s.markers.size / 2} fill=${s.color}></circle>`,
            )
        : nothing;
      return svg`<g class="series" data-series=${s.id} aria-hidden="true">
        <path class="line ${this.animated ? 'draw' : ''}" part="line" pathLength="1" d=${d} stroke=${s.color} style=${`--war-linechart-duration:${this.duration}ms`}></path>${marks}</g>`;
    });

    const activeMarks =
      activeIdx === undefined
        ? nothing
        : svg`<g class="active" aria-hidden="true"><line class="crosshair" x1=${xAt(activeIdx)} x2=${xAt(activeIdx)} y1=${top} y2=${top + ph}></line>
          ${visible.map((s) => {
            const p = s.points[activeIdx];
            return p && p.value !== null
              ? svg`<circle class="marker active-marker" cx=${xAt(activeIdx)} cy=${yAt(p.value)} r="5" fill=${s.color}></circle>`
              : nothing;
          })}</g>`;

    const yAxis = svg`<g class="axis axis-y" part="axis" aria-hidden="true">
      <line class="axis-line" x1=${left} x2=${left} y1=${top} y2=${top + ph}></line>
      ${domain.ticks.map((t, i) => svg`<text x=${left - 8} y=${yAt(t)} dy="0.35em" text-anchor="end">${yTexts[i]}</text>`)}</g>`;
    const base = top + ph;
    const xAxis = svg`<g class="axis axis-x" part="axis" aria-hidden="true">
      <line class="axis-line" x1=${left} x2=${left + pw} y1=${base} y2=${base}></line>
      ${cats.map((_, i) => {
        if (i % skip) return nothing;
        const x = xAt(i);
        const text = xTexts[i];
        if (!rot)
          return svg`<text x=${x} y=${base + 16} text-anchor="middle">${text}</text>`;
        const anchor = rot < 0 ? 'end' : 'start';
        return svg`<text x=${x} y=${base + 10} dy="0.35em" text-anchor=${anchor} transform=${`rotate(${rot} ${x} ${base + 10})`} data-rotation=${rot}>${text}</text>`;
      })}</g>`;

    const tip =
      activeIdx !== undefined && this.tooltipMode === 'shared'
        ? this.renderTooltip(activeIdx, domain, xAt(activeIdx), W)
        : nothing;

    return html`<div class="frame">
      ${keyed(
        this.version,
        html`<svg
          part="svg"
          width=${W}
          height=${H}
          viewBox="0 0 ${W} ${H}"
          role=${a11yOn ? role : 'presentation'}
          aria-label=${a11yOn ? name : nothing}
          aria-hidden=${a11yOn ? nothing : 'true'}
          tabindex=${a11yOn && this.keyboard ? '0' : nothing}
          @keydown=${this.onKey}
          @blur=${this.onLeave}
          @pointermove=${this.onMove}
          @pointerleave=${this.onLeave}
        >
          ${gridY}${gridX}${yAxis}${xAxis}${lines}${above ? html`` : nothing}${activeMarks}
          <rect
            class="hit"
            x=${left}
            y=${top}
            width=${pw}
            height=${ph}
            aria-hidden="true"
          ></rect>
        </svg>`,
      )}
      ${tip} ${showLegend ? this.renderLegend() : nothing}
      ${this.renderTable(domain)}
      <div class="sr-only" role="status" aria-live="polite">${live}</div>
    </div>`;
  }

  private renderLegend(): TemplateResult {
    return html`<ul
      class="legend"
      part="legend"
      aria-label=${this.localize.message('lineChartLegend')}
    >
      ${this.resolved.series.map(
        (s) =>
          html`<li ?data-hidden=${!s.visible} data-series=${s.id}>
            <span
              class="swatch"
              style="background:${s.color}"
              aria-hidden="true"
            ></span
            >${s.name}
          </li>`,
      )}
    </ul>`;
  }

  private renderTooltip(
    index: number,
    domain: Domain,
    x: number,
    width: number,
  ): TemplateResult {
    const cat = this.resolved.categories[index] ?? '';
    const first = this.resolved.series.find(
      (s) => s.points[index]?.datum !== undefined,
    )?.points[index];
    let header = cat;
    const xf = this.tooltip?.xFormatter;
    if (xf) {
      try {
        header = String(xf(cat, first));
      } catch {
        /* keep the category */
      }
    }
    const flip = x > width / 2;
    const style = flip
      ? `right:${width - x + 12}px;top:12px`
      : `left:${x + 12}px;top:12px`;
    return html`<div
      class="tooltip"
      part="tooltip"
      style=${style}
      data-index=${index}
    >
      <b>${header}</b>
      ${this.resolved.series
        .filter((s) => s.visible)
        .map(
          (s) =>
            html`<div class="row" data-series=${s.id}>
              <span class="name"
                ><i class="dot" style="background:${s.color}"></i
                >${s.name}</span
              >
              <span class="value"
                >${this.valueText(s.points[index], s, domain)}</span
              >
            </div>`,
        )}
    </div>`;
  }

  private liveText(index: number, domain: Domain): string {
    const values = this.resolved.series
      .filter((s) => s.visible)
      .map((s) => `${s.name} ${this.valueText(s.points[index], s, domain)}`)
      .join(', ');
    return this.localize.message('lineChartPoint', {
      category: this.resolved.categories[index] ?? '',
      values,
    });
  }

  private renderTable(domain: Domain): TemplateResult {
    const visible = this.resolved.series.filter((s) => s.visible);
    return html`<table class="sr-only">
      <caption>
        ${this.localize.message('lineChartTable')}
      </caption>
      <thead>
        <tr>
          <th scope="col">${this.localize.message('lineChartCategory')}</th>
          ${visible.map((s) => html`<th scope="col">${s.name}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${this.resolved.categories.map(
          (c, i) =>
            html`<tr>
              <th scope="row">${c}</th>
              ${visible.map((s) => html`<td>${this.valueText(s.points[i], s, domain)}</td>`)}
            </tr>`,
        )}
      </tbody>
    </table>`;
  }
}

defineWarElement('line-chart', WarLineChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-line-chart': WarLineChart;
  }
}
