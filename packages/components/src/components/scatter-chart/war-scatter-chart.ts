import { svg, type PropertyDeclarations, type SVGTemplateResult } from 'lit';
import { exportTokens, themes } from '@warlockcode/warui-themes';
import { defineWarElement } from '../../base/registration.js';
import { niceTicks } from '../bar-chart/bar-chart-layout.js';
import {
  field,
  toNumber,
  WarChartElement,
  type ChartBox,
} from '../chart-kit/chart-element.js';
import type {
  WarChartItemDetail,
  WarChartMark,
  WarChartTableData,
} from '../chart-kit/chart-types.js';
import {
  linePath,
  shapePath,
  type WarSparklineShape,
} from '../sparkline/sparkline-core.js';
import {
  cluster,
  correlation,
  ellipse,
  fit,
  hull,
  inside,
  mean,
  scale,
  withBreaks,
  type WarScatterBreak,
  type WarScatterScale,
  type WarScatterTrend,
  type XY,
} from './scatter-math.js';

import type {
  ChartExportFeature,
} from '../chart-kit/chart-features.js';

export type WarScatterShape = WarSparklineShape | 'cross';

function luminance(hex: string | undefined): number | null {
  const m = /^#([0-9a-f]{6})$/i.exec(hex ?? '');
  if (!m) return null;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(m[1]!.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

/** WCAG contrast ratio of two hex colours, or null when they are not plain hex. */
function contrast(a: string | undefined, b: string | undefined): number | null {
  const [x, y] = [luminance(a), luminance(b)];
  if (x === null || y === null) return null;
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export interface WarScatterSeries {
  name: string;
  data: unknown[];
  shape?: WarScatterShape;
  /** Uses the second vertical axis. */
  secondAxis?: boolean;
}

export interface WarScatterReference {
  axis: 'x' | 'y';
  /** A number, or `mean` / `median` of the shown points. */
  value: number | 'mean' | 'median';
  label?: string;
}

export interface WarScatterAnnotation {
  x: number;
  y: number;
  text: string;
}

export interface WarScatterView {
  x?: XY;
  y?: XY;
}

export interface WarScatterStats {
  count: number;
  meanX: number;
  meanY: number;
  correlation: number;
  quartilesY: [number, number, number];
}

interface Frame {
  left: number;
  right: number;
  top: number;
  bottom: number;
  x: ReturnType<typeof scale>;
  y: ReturnType<typeof scale>;
  xDomain: XY;
  yDomain: XY;
}

const quantile = (sorted: readonly number[], q: number) => {
  const at = (sorted.length - 1) * q;
  const low = sorted[Math.floor(at)] ?? 0;
  return low + ((sorted[Math.ceil(at)] ?? low) - low) * (at - Math.floor(at));
};

const shapes: WarScatterShape[] = [
  'circle',
  'square',
  'diamond',
  'triangle',
  'cross',
];

/**
 * Scatter and bubble chart with linear, log, power, time and category axes.
 *
 * @element war-scatter-chart
 * @fires {CustomEvent} war-item-click - A point was activated (cancelable).
 * @fires {CustomEvent} war-item-hover - The pointer entered a point.
 * @fires {CustomEvent} war-item-menu - Context menu of a point was requested (cancelable).
 * @fires {CustomEvent} war-selection-change - The selection changed.
 * @fires {CustomEvent} war-legend-toggle - A series is about to be shown or hidden (cancelable).
 * @fires {CustomEvent} war-view-change - The zoomed or panned domain changed.
 * @fires {CustomEvent} war-point-change - A point was moved by the user.
 * @fires {CustomEvent} war-data-warning - Points without usable coordinates were skipped.
 * @fires {CustomEvent} war-data-error - Records could not be used.
 * @fires {CustomEvent} war-load - `source` delivered records.
 * @fires {CustomEvent} war-frame-change - The shown period changed.
 * @fires {CustomEvent} war-theme-change - The theme changed.
 * @slot header - Content above the chart.
 * @slot footer - Content below the chart.
 * @csspart mark - One point.
 * @csspart axis - An axis with its ticks.
 * @csspart reference - A reference line.
 * @csspart trend - A trend line.
 * @csspart legend - The legend.
 * @csspart tooltip - The tooltip.
 * @csspart table - The data table.
 * @cssprop --war-chart-color-1 - First series colour (up to 12).
 * @cssprop --war-chart-grid-color - Grid and axis colour.
 */
export class WarScatterChart extends WarChartElement {
  static override properties: PropertyDeclarations = {
    series: { attribute: false },
    xField: { type: String, attribute: 'x-field' },
    yField: { type: String, attribute: 'y-field' },
    sizeField: { type: String, attribute: 'size-field' },
    seriesField: { type: String, attribute: 'series-field' },
    keyField: { type: String, attribute: 'key-field' },
    errorXField: { type: String, attribute: 'error-x-field' },
    errorYField: { type: String, attribute: 'error-y-field' },
    imageField: { type: String, attribute: 'image-field' },
    xType: { type: String, attribute: 'x-type' },
    yType: { type: String, attribute: 'y-type' },
    xDomain: { attribute: false },
    yDomain: { attribute: false },
    view: { attribute: false },
    invertX: { type: Boolean, attribute: 'invert-x' },
    invertY: { type: Boolean, attribute: 'invert-y' },
    axisBreaks: { attribute: false },
    nonce: { type: String },
    writingMode: { type: String, attribute: 'writing-mode' },
    textLineHeight: { type: String, attribute: 'text-line-height' },
    breakLabel: { type: String, attribute: 'break-label' },
    xTitle: { type: String, attribute: 'x-title' },
    yTitle: { type: String, attribute: 'y-title' },
    y2Title: { type: String, attribute: 'y2-title' },
    xFormat: { attribute: false },
    noGrid: { type: Boolean, attribute: 'no-grid' },
    bands: { type: Boolean },
    references: { attribute: false },
    quadrants: { attribute: false },
    trend: { type: String },
    enclosure: { type: String },
    radius: { type: Number },
    maxRadius: { type: Number, attribute: 'max-radius' },
    pointOpacity: { type: Number, attribute: 'point-opacity' },
    shape: { type: String },
    jitter: { type: Number },
    pointLabels: { type: String, attribute: 'point-labels' },
    connect: { type: String },
    outliers: { type: Number },
    heatCells: { type: Number, attribute: 'heat-cells' },
    marginals: { type: Boolean },
    clusters: { type: Number },
    ranges: { attribute: false },
    annotations: { attribute: false },
    maxPoints: { type: Number, attribute: 'max-points' },
    zoomable: { type: Boolean },
    brush: { type: String },
    crosshair: { type: Boolean },
    editablePoints: { type: Boolean, attribute: 'editable-points' },
    cursor: { state: true },
    band: { state: true },
  };

  declare series: WarScatterSeries[] | undefined;
  declare xField: string;
  declare yField: string;
  declare sizeField: string;
  declare seriesField: string;
  declare keyField: string;
  declare errorXField: string;
  declare errorYField: string;
  declare imageField: string;
  declare xType: WarScatterScale;
  declare yType: WarScatterScale;
  declare xDomain: [number, number] | undefined;
  declare yDomain: [number, number] | undefined;
  /** Zoomed domain; `undefined` shows everything. */
  declare view: WarScatterView | undefined;
  declare invertX: boolean;
  declare invertY: boolean;
  /** Ranges skipped on an axis; a mark is drawn at each cut. */
  declare axisBreaks: WarScatterBreak[];
  /** Nonce for any style element the page's content policy asks for. */
  declare nonce: string;
  /** Writing mode of the text parts; the plot itself stays horizontal. */
  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';
  /** Line height for tall scripts, any CSS value. */
  declare textLineHeight: string;
  /** Every n-th point is drawn: 1 means all points in view. */
  detailStep = 1;
  /** Announcement of a cut; `{axis}`, `{from}` and `{to}` are replaced. */
  declare breakLabel: string;
  declare xTitle: string;
  declare yTitle: string;
  declare y2Title: string;
  declare xFormat:
    Intl.NumberFormatOptions | Intl.DateTimeFormatOptions | undefined;
  declare noGrid: boolean;
  declare bands: boolean;
  declare references: WarScatterReference[] | undefined;
  /** Split values and names: top-left, top-right, bottom-left, bottom-right. */
  declare quadrants:
    | { x: number; y: number; labels?: [string, string, string, string] }
    | undefined;
  declare trend: WarScatterTrend | '';
  declare enclosure: 'hull' | 'ellipse' | '';
  declare radius: number;
  declare maxRadius: number;
  declare pointOpacity: number;
  declare shape: WarScatterShape | 'auto';
  /** Random-looking but repeatable offset in pixels to separate equal points. */
  declare jitter: number;
  declare pointLabels: 'all' | 'top' | 'outliers' | 'selected' | '';
  declare connect: 'line' | 'arrow' | '';
  /** Flags points farther than this many deviations from the linear fit. */
  declare outliers: number;
  /** Replaces the points with a heat grid of this many columns. */
  declare heatCells: number;
  declare marginals: boolean;
  declare clusters: number;
  declare ranges:
    | {
        x?: [number, number];
        y?: [number, number];
        size?: [number, number];
      }
    | undefined;
  declare annotations: WarScatterAnnotation[] | undefined;
  /** Draws an even sample when there are more points than this. */
  declare maxPoints: number;
  declare zoomable: boolean;
  declare brush: 'box' | 'lasso' | '';
  declare crosshair: boolean;
  declare editablePoints: boolean;
  declare private cursor: XY | null;
  declare private band: XY[] | null;

  private frameBox!: Frame;
  private skipped = 0;
  private reported = 0;
  private categories: string[] = [];
  private edits: { key: string; x: number; y: number }[] = [];
  private moved = new Map<string, XY>();
  private gesture: {
    start: XY;
    key?: string;
    view?: WarScatterView;
    dragged: boolean;
  } | null = null;

  constructor() {
    super();
    this.xField = 'x';
    this.yField = 'y';
    this.sizeField = '';
    this.seriesField = '';
    this.keyField = 'label';
    this.errorXField = '';
    this.errorYField = '';
    this.imageField = '';
    this.xType = 'linear';
    this.yType = 'linear';
    this.invertX = false;
    this.invertY = false;
    this.axisBreaks = [];
    this.nonce = '';
    this.writingMode = 'horizontal-tb';
    this.textLineHeight = '';
    this.breakLabel = 'Scale cut on the {axis} axis: {from} to {to} is skipped';
    this.xTitle = '';
    this.yTitle = '';
    this.y2Title = '';
    this.noGrid = false;
    this.bands = false;
    this.trend = '';
    this.enclosure = '';
    this.radius = 5;
    this.maxRadius = 22;
    this.pointOpacity = 0.85;
    this.shape = 'auto';
    this.jitter = 0;
    this.pointLabels = '';
    this.connect = '';
    this.outliers = 0;
    this.heatCells = 0;
    this.marginals = false;
    this.clusters = 0;
    this.maxPoints = 2000;
    this.zoomable = false;
    this.brush = '';
    this.crosshair = false;
    this.editablePoints = false;
    this.cursor = null;
    this.band = null;
    this.height = 300;
  }

  /** SCAT-A11-F06: keep browser export utilities outside the basic view. */
  protected override importFeature(): Promise<ChartExportFeature> {
    return import('../bar-chart/bar-chart-export.js');
  }

  /** Number of records without usable coordinates. */
  get skippedCount(): number {
    return this.skipped;
  }

  private coordinate(value: unknown, type: WarScatterScale): number | null {
    if (type === 'category') {
      if (value === undefined || value === null) return null;
      const name = value as string;
      if (!this.categories.includes(name)) this.categories.push(name);
      return this.categories.indexOf(name);
    }
    if (type === 'time') {
      const time = new Date(value as string).getTime();
      return value === null || Number.isNaN(time) ? null : time;
    }
    const number = toNumber(value);
    return number === null || (type === 'log' && number <= 0) ? null : number;
  }

  protected override buildMarks(records: unknown[]): WarChartMark[] {
    this.categories = [];
    this.skipped = 0;
    const groups: { name?: string; data: unknown[] }[] = this.series?.length
      ? this.series
      : [{ data: records }];
    let marks: WarChartMark[] = [];
    const seen = new Set<string>();
    for (const group of groups)
      group.data.forEach((raw, index) => {
        const pair = Array.isArray(raw) ? raw : null;
        const read = (name: string, at: number): unknown =>
          pair ? pair[at] : field(raw, name);
        const x = this.coordinate(read(this.xField, 0), this.xType);
        const y = this.coordinate(read(this.yField, 1), this.yType);
        if (x === null || y === null) {
          this.skipped++;
          return;
        }
        const series =
          group.name ??
          (this.seriesField ? String(field(raw, this.seriesField)) : undefined);
        const own = pair ? undefined : (field(raw, this.keyField) as string);
        const label = String(own ?? `${series ?? 'Point'} ${index + 1}`);
        let key = label;
        if (seen.has(key)) key = `${label} (${series ?? ''}${index + 1})`;
        seen.add(key);
        const [mx, my] = this.moved.get(key) ?? [x, y];
        marks.push({
          key,
          label,
          series,
          x: mx,
          y: my,
          value: my,
          size: this.sizeField
            ? (toNumber(field(raw, this.sizeField)) ?? 0)
            : undefined,
          color: '',
          raw,
        });
      });
    const within = (v: number, range?: XY) =>
      !range || (v >= range[0] && v <= range[1]);
    marks = marks.filter(
      (m) =>
        within(m.x!, this.ranges?.x) &&
        within(m.y!, this.ranges?.y) &&
        within(m.size ?? 0, this.ranges?.size),
    );
    if (this.clusters > 1) {
      const own = cluster(
        marks.map((m) => [m.x!, m.y!]),
        this.clusters,
      );
      marks.forEach((m, i) => (m.series = `Cluster ${own[i]! + 1}`));
      marks.sort((a, b) => a.series!.localeCompare(b.series!));
    }
    const names = [...new Set(marks.map((m) => m.series ?? ''))];
    if (this.sort === 'label')
      names.sort(new Intl.Collator(this.resolvedLocale).compare);
    marks.forEach((m) => {
      const raw = m.raw as Record<string, unknown>;
      m.color = this.colorFor(
        {
          key: m.series ?? m.key,
          value: m.y,
          color: (raw?.[this.colorField] as string) ?? '',
        },
        names.indexOf(m.series ?? ''),
      );
    });
    // Keyboard order follows the horizontal position within each series.
    marks.sort(
      (a, b) =>
        names.indexOf(a.series ?? '') - names.indexOf(b.series ?? '') ||
        a.x! - b.x!,
    );
    if (this.skipped && this.skipped !== this.reported)
      this.emit('data-warning', {
        warnings: [`${this.skipped} points skipped`],
      });
    this.reported = this.skipped;
    return marks;
  }

  protected override legendKey(mark: WarChartMark): string {
    return mark.series ?? mark.key;
  }

  protected override legendEntries() {
    const seen = new Map<string, WarChartMark>();
    for (const m of this.marks)
      if (m.series && !seen.has(m.series)) seen.set(m.series, m);
    return [...seen].map(([name, m], index) => ({
      index,
      label: name,
      color: m.color,
      hidden: this.hiddenKeys.includes(name),
      active: this.active === name,
    }));
  }

  /** A horizontal value in the axis format. */
  formatX(x: number): string {
    if (this.xType === 'category') return this.categories[Math.round(x)] ?? '';
    if (this.xType === 'time')
      return new Intl.DateTimeFormat(this.resolvedLocale, {
        timeZone: 'UTC',
        ...(this.xFormat ?? {
          month: 'short',
          day: 'numeric',
        }),
      }).format(x);
    return new Intl.NumberFormat(this.resolvedLocale, this.xFormat).format(x);
  }

  protected override compareValue(mark: WarChartMark): number | undefined {
    const before = this.compareData?.find(
      (raw) => field(raw, this.keyField) === mark.label,
    );
    return toNumber(field(before, this.yField)) ?? undefined;
  }

  protected override describe(mark: WarChartMark): string {
    const size =
      mark.size === undefined
        ? ''
        : `, ${this.sizeField} ${this.formatValue(mark.size)}`;
    return `${mark.series ? `${mark.series}, ` : ''}${mark.label}: ${this.xTitle || 'x'} ${this.formatX(mark.x!)}, ${this.yTitle || 'y'} ${this.formatValue(mark.y!)}${size}${this.delta(mark)}`;
  }

  protected override tooltipContent(mark: WarChartMark): unknown {
    return this.tooltipFormat ? this.tooltipFormat(mark) : this.describe(mark);
  }

  protected override detail(mark: WarChartMark): WarChartItemDetail & {
    x: number;
    y: number;
    size?: number;
  } {
    return {
      ...super.detail(mark),
      x: mark.x!,
      y: mark.y!,
      size: mark.size,
    };
  }

  override getTableData(): WarChartTableData {
    const sized = !!this.sizeField;
    return {
      header: [
        this.text.item,
        this.xTitle || 'x',
        this.yTitle || 'y',
        ...(sized ? [this.sizeField] : []),
      ],
      rows: this.visible().map((m) => ({
        key: m.key,
        datum: m.raw,
        category: m.series ? `${m.series} · ${m.label}` : m.label,
        values: [m.x!, m.y!, ...(sized ? [m.size ?? null] : [])],
      })),
    };
  }

  /** Statistics of the shown points, or of the given keys. */
  stats(keys?: readonly string[]): WarScatterStats {
    const marks = this.visible().filter((m) => !keys || keys.includes(m.key));
    const ys = marks.map((m) => m.y!).sort((a, b) => a - b);
    return {
      count: marks.length,
      meanX: mean(marks.map((m) => m.x!)),
      meanY: mean(ys),
      correlation: correlation(marks.map((m) => [m.x!, m.y!])),
      quartilesY: [quantile(ys, 0.25), quantile(ys, 0.5), quantile(ys, 0.75)],
    };
  }

  /** The linear or chosen fit of the shown points. */
  getFit() {
    return fit(
      this.visible().map((m) => [m.x!, m.y!]),
      this.trend || 'linear',
    );
  }

  /** Keys of the points beyond `outliers` deviations from the linear fit. */
  getOutliers(deviations = this.outliers || 2): string[] {
    const marks = this.visible();
    const line = fit(
      marks.map((m) => [m.x!, m.y!]),
      'linear',
    );
    if (!line) return [];
    const left = marks.map((m) => m.y! - line.predict(m.x!));
    const spread = Math.sqrt(mean(left.map((v) => v * v)));
    return marks
      .filter((_, i) => spread && Math.abs(left[i]!) > deviations * spread)
      .map((m) => m.key);
  }

  /** Zooms by a factor around the centre; above 1 zooms in. */
  zoom(factor: number, at?: XY): void {
    const f = this.frameBox;
    if (!f) return;
    const [cx, cy] = at ?? [(f.left + f.right) / 2, (f.top + f.bottom) / 2];
    const around = (px: number, c: number) => c + (px - c) / factor;
    const range = (s: Frame['x'], a: number, b: number, c: number): XY => {
      const values = [s.from(around(a, c)), s.from(around(b, c))];
      return [Math.min(...values), Math.max(...values)];
    };
    this.setView({
      x: range(f.x, f.left, f.right, cx),
      y: range(f.y, f.top, f.bottom, cy),
    });
  }

  resetView(): void {
    this.setView(undefined);
  }

  private setView(view: WarScatterView | undefined): void {
    this.view = view;
    this.emit('view-change', { view });
  }

  /** Moves a point, remembering the old position for `undo()`. */
  movePoint(key: string, x: number, y: number): void {
    const mark = this.marks.find((m) => m.key === key);
    if (!mark) return;
    this.edits.push({ key, x: mark.x!, y: mark.y! });
    this.moved.set(key, [x, y]);
    this.emit('point-change', { key, x, y });
    this.requestUpdate();
  }

  undo(): void {
    const last = this.edits.pop();
    if (!last) return;
    this.moved.set(last.key, [last.x, last.y]);
    this.emit('point-change', last);
    this.requestUpdate();
  }

  addPoints(...records: unknown[]): void {
    this.data = [...this.data, ...records];
  }

  removePoint(key: string): void {
    const raw = this.marks.find((m) => m.key === key)?.raw;
    this.data = this.data.filter((record) => record !== raw);
  }

  private domain(
    values: number[],
    own: XY | undefined,
    view: XY | undefined,
    type: WarScatterScale,
  ): XY {
    if (view) return view;
    if (own) return own;
    if (type === 'category') return [-0.5, this.categories.length - 0.5];
    const low = Math.min(...values);
    const high = Math.max(...values);
    if (!values.length) return [0, 1];
    if (type === 'log') return [low / 1.2, high * 1.2];
    const pad = (high - low || Math.abs(high) || 1) * 0.06;
    if (type === 'time') return [low - pad, high + pad];
    const ticks = niceTicks(low - pad, high + pad, 5);
    return [
      Math.min(low - pad, ticks[0]!),
      Math.max(high + pad, ticks.at(-1)!),
    ];
  }

  private ticks(
    type: WarScatterScale,
    [low, high]: XY,
    count: number,
  ): number[] {
    let ticks: number[];
    if (type === 'category') ticks = this.categories.map((_, i) => i);
    else if (type === 'log') {
      ticks = [];
      for (let e = Math.floor(Math.log10(low)); 10 ** e <= high; e++)
        ticks.push(10 ** e);
    } else if (type === 'time')
      ticks = Array.from(
        { length: count },
        (_, i) => low + ((high - low) * (i + 0.5)) / count,
      );
    else ticks = niceTicks(low, high, count);
    return ticks.filter((t) => t >= low && t <= high);
  }

  private axes(
    f: Frame,
    box: ChartBox,
    y2: Frame['y'] | null,
    y2Domain: XY,
  ): SVGTemplateResult[] {
    const rtl = this.direction === 'rtl';
    const out: SVGTemplateResult[] = [];
    const line = (x1: number, y1: number, x2: number, y2_: number) =>
      svg`<line class="grid-line" x1=${x1} y1=${y1} x2=${x2} y2=${y2_}></line>`;
    const cut = (axis: 'x' | 'y', t: number) =>
      this.axisBreaks.some((b) => b.axis === axis && t > b.from && t < b.to);
    const xs = this.ticks(
      this.xType,
      f.xDomain,
      box.width < 360 ? 4 : 6,
    ).filter((t) => !cut('x', t));
    const ys = this.ticks(this.yType, f.yDomain, 5).filter((t) => !cut('y', t));
    if (this.bands)
      ys.forEach((tick, i) => {
        if (i % 2 || ys[i + 1] === undefined) return;
        const a = f.y.to(tick);
        const b = f.y.to(ys[i + 1]!);
        out.push(
          svg`<rect x=${f.left} y=${Math.min(a, b)} width=${f.right - f.left} height=${Math.abs(a - b)} style="fill:var(--war-chart-band-color, var(--war-color-border));opacity:0.25"></rect>`,
        );
      });
    const end = rtl ? 'start' : 'end';
    out.push(svg`<g part="axis">
      ${line(f.left, f.bottom, f.right, f.bottom)}
      ${line(f.left, f.top, f.left, f.bottom)}
      ${xs.map((t) => {
        const x = f.x.to(t);
        return svg`${this.noGrid ? '' : line(x, f.top, x, f.bottom)}<text x=${x} y=${f.bottom + 14} text-anchor="middle">${this.formatX(t)}</text>`;
      })}
      ${ys.map((t) => {
        const y = f.y.to(t);
        return svg`${this.noGrid ? '' : line(f.left, y, f.right, y)}<text x=${f.left - 4} y=${y + 4} text-anchor=${end}>${this.formatValue(t)}</text>`;
      })}
      ${
        y2
          ? this.ticks('linear', y2Domain, 5).map(
              (t) =>
                svg`<text x=${f.right + 4} y=${y2.to(t) + 4} text-anchor=${rtl ? 'end' : 'start'}>${this.formatValue(t)}</text>`,
            )
          : ''
      }
      ${this.axisBreaks.map((b) => {
        const vertical = b.axis === 'x';
        const at = (vertical ? f.x : f.y).to(b.from);
        const note = this.breakLabel
          .replace('{axis}', b.axis)
          .replace('{from}', this.formatValue(b.from))
          .replace('{to}', this.formatValue(b.to));
        return svg`<g part="axis-break" role="img" aria-label=${note}>
          <title>${note}</title>
          ${
            vertical
              ? svg`<path d="M${at - 4} ${f.bottom - 5}l8 -4M${at - 4} ${f.bottom + 1}l8 -4" style="stroke:var(--war-color-on-surface);fill:none"></path>`
              : svg`<path d="M${f.left - 5} ${at + 4}l8 -4M${f.left - 1} ${at + 4}l8 -4" style="stroke:var(--war-color-on-surface);fill:none"></path>`
          }</g>`;
      })}
      <text x=${(f.left + f.right) / 2} y=${box.height - 3} text-anchor="middle">${this.xTitle}</text>
      ${
        this.writingMode === 'horizontal-tb'
          ? svg`<text transform="translate(11 ${(f.top + f.bottom) / 2}) rotate(-90)" text-anchor="middle">${this.yTitle}</text>`
          : svg`<text class="vertical-title" x="11" y=${(f.top + f.bottom) / 2} text-anchor="middle" dominant-baseline="central" style=${`writing-mode:${this.writingMode}`}>${this.yTitle}</text>`
      }
      <text transform="translate(${box.width - 4} ${(f.top + f.bottom) / 2}) rotate(-90)" text-anchor="middle">${y2 ? this.y2Title : ''}</text>
    </g>`);
    return out;
  }

  private overlays(marks: WarChartMark[], f: Frame): SVGTemplateResult[] {
    const out: SVGTemplateResult[] = [];
    const groups = new Map<string, WarChartMark[]>();
    for (const m of marks)
      groups.set(m.series ?? '', [...(groups.get(m.series ?? '') ?? []), m]);
    const place = ([x, y]: XY): XY => [f.x.to(x), f.y.to(y)];
    if (this.quadrants) {
      const { x, y, labels } = this.quadrants;
      const px = f.x.to(x);
      const py = f.y.to(y);
      const names = labels ?? ['', '', '', ''];
      out.push(svg`<g aria-hidden="true">
        <rect x=${px} y=${f.top} width=${Math.max(0, f.right - px)} height=${Math.max(0, py - f.top)} style="fill:var(--war-color-success);opacity:0.08"></rect>
        <rect x=${f.left} y=${py} width=${Math.max(0, px - f.left)} height=${Math.max(0, f.bottom - py)} style="fill:var(--war-color-danger);opacity:0.08"></rect>
        <line class="grid-line" x1=${px} x2=${px} y1=${f.top} y2=${f.bottom}></line>
        <line class="grid-line" x1=${f.left} x2=${f.right} y1=${py} y2=${py}></line>
        ${names.map(
          (name, i) =>
            svg`<text x=${i % 2 ? f.right - 4 : f.left + 4} y=${i < 2 ? f.top + 12 : f.bottom - 4} text-anchor=${(i % 2 === 1) === (this.direction === 'ltr') ? 'end' : 'start'}>${name}</text>`,
        )}</g>`);
    }
    for (const [, group] of groups) {
      const points = group.map((m): XY => [m.x!, m.y!]);
      const color = group[0]!.color;
      if (this.enclosure) {
        const ring = (
          this.enclosure === 'hull' ? hull(points) : ellipse(points)
        ).map(place);
        if (ring.length)
          out.push(
            svg`<path part="enclosure" d="${linePath(ring)}Z" style="fill:${color};fill-opacity:0.12;stroke:${color}"></path>`,
          );
      }
      if (this.connect) {
        const ordered = group.map((m): XY => place([m.x!, m.y!]));
        out.push(
          svg`<path part="path" d=${linePath(ordered)} style="fill:none;stroke:${color};stroke-width:1.5" marker-mid=${this.connect === 'arrow' ? `url(#${this.uid}-arrow)` : ''} marker-end=${this.connect === 'arrow' ? `url(#${this.uid}-arrow)` : ''}></path>`,
        );
      }
      const line = this.trend ? fit(points, this.trend) : null;
      if (line) {
        const xs = points.map((p) => p[0]);
        const low = Math.min(...xs);
        const step = (Math.max(...xs) - low) / 40;
        const curve = Array.from({ length: 41 }, (_, i) =>
          place([low + i * step, line.predict(low + i * step)]),
        );
        out.push(svg`<g part="trend"><path d=${linePath(curve)} style="fill:none;stroke:${color};stroke-width:2;stroke-dasharray:6 3"></path>
          <text x=${curve.at(-1)![0]} y=${curve.at(-1)![1] - 6} text-anchor="end">${line.equation}, R² ${line.r2.toFixed(2)}</text></g>`);
      }
    }
    for (const reference of this.references ?? []) {
      const values = marks
        .map((m) => (reference.axis === 'x' ? m.x! : m.y!))
        .sort((a, b) => a - b);
      const value =
        reference.value === 'mean'
          ? mean(values)
          : reference.value === 'median'
            ? quantile(values, 0.5)
            : reference.value;
      const vertical = reference.axis === 'x';
      const at = vertical ? f.x.to(value) : f.y.to(value);
      const text = `${reference.label ?? reference.value} ${vertical ? this.formatX(value) : this.formatValue(value)}`;
      out.push(svg`<g part="reference">
        <line x1=${vertical ? at : f.left} x2=${vertical ? at : f.right} y1=${vertical ? f.top : at} y2=${vertical ? f.bottom : at} style="stroke:var(--war-color-danger);stroke-dasharray:4 4"></line>
        <text x=${vertical ? at + 4 : f.right - 4} y=${vertical ? f.top + 10 : at - 4} text-anchor=${vertical === (this.direction === 'ltr') ? 'start' : 'end'}>${text}</text></g>`);
    }
    return out;
  }

  private heat(marks: WarChartMark[], f: Frame): SVGTemplateResult[] {
    const columns = this.heatCells;
    const size = (f.right - f.left) / columns;
    const cells = new Map<string, { i: number; j: number; count: number }>();
    for (const m of marks) {
      const i = Math.floor((f.x.to(m.x!) - f.left) / size);
      const j = Math.floor((f.y.to(m.y!) - f.top) / size);
      const cell = cells.get(`${i},${j}`) ?? { i, j, count: 0 };
      cell.count++;
      cells.set(`${i},${j}`, cell);
    }
    const max = Math.max(1, ...[...cells.values()].map((c) => c.count));
    return [...cells.values()].map(
      (c) =>
        svg`<rect part="cell" x=${f.left + c.i * size} y=${f.top + c.j * size} width=${size} height=${size} style="fill:var(--war-color-primary);opacity:${0.15 + (0.85 * c.count) / max}"><title>${c.count}</title></rect>`,
    );
  }

  private histograms(marks: WarChartMark[], f: Frame): SVGTemplateResult[] {
    const bins = 16;
    const count = (
      pixel: (m: WarChartMark) => number,
      from: number,
      to: number,
    ) => {
      const out = new Array<number>(bins).fill(0);
      for (const m of marks) {
        const i = Math.floor(((pixel(m) - from) / (to - from)) * bins);
        out[Math.max(0, Math.min(bins - 1, i))]!++;
      }
      return out;
    };
    const xs = count((m) => f.x.to(m.x!), f.left, f.right);
    const ys = count((m) => f.y.to(m.y!), f.top, f.bottom);
    const w = (f.right - f.left) / bins;
    const h = (f.bottom - f.top) / bins;
    const style = 'fill:var(--war-color-primary);opacity:0.5';
    return [
      ...xs.map((n, i) => {
        const size = (n / Math.max(...xs)) * 28;
        return svg`<rect part="marginal" x=${f.left + i * w + 1} y=${f.top - 3 - size} width=${w - 2} height=${size} style=${style}></rect>`;
      }),
      ...ys.map((n, i) => {
        const size = (n / Math.max(...ys)) * 28;
        return svg`<rect part="marginal" x=${f.right + 3} y=${f.top + i * h + 1} width=${size} height=${h - 2} style=${style}></rect>`;
      }),
    ];
  }

  protected override draw(
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult[] {
    const second = new Set(
      this.series?.filter((s) => s.secondAxis).map((s) => s.name),
    );
    const main = marks.filter((m) => !second.has(m.series ?? ''));
    const other = marks.filter((m) => second.has(m.series ?? ''));
    const left = this.yTitle ? 54 : 40;
    const right = box.width - (other.length ? 48 : this.marginals ? 40 : 12);
    const top = this.marginals ? 40 : 10;
    const bottom = box.height - (this.xTitle ? 36 : 22);
    const xDomain = this.domain(
      marks.map((m) => m.x!),
      this.xDomain,
      this.view?.x,
      this.xType,
    );
    const yDomain = this.domain(
      main.map((m) => m.y!),
      this.yDomain,
      this.view?.y,
      this.yType,
    );
    const f: Frame = {
      left,
      right,
      top,
      bottom,
      xDomain,
      yDomain,
      x: withBreaks(
        this.xType,
        xDomain,
        this.invertX ? [right, left] : [left, right],
        this.axisBreaks.filter((b) => b.axis === 'x'),
      ),
      y: withBreaks(
        this.yType,
        yDomain,
        this.invertY ? [top, bottom] : [bottom, top],
        this.axisBreaks.filter((b) => b.axis === 'y'),
      ),
    };
    this.frameBox = f;
    const y2Domain = this.domain(
      other.map((m) => m.y!),
      undefined,
      undefined,
      'linear',
    );
    const y2 = other.length ? scale('linear', y2Domain, [bottom, top]) : null;
    const maxSize = Math.max(0, ...marks.map((m) => m.size ?? 0));
    const names = [...new Set(this.marks.map((m) => m.series ?? ''))];
    const odd = this.outliers ? this.getOutliers() : [];
    const ranked = [...marks].sort((a, b) => b.y! - a.y!).slice(0, 3);
    // Level of detail: only the points in view count, so zooming in
    // brings back the points that an overview skipped.
    const inView = this.view
      ? marks.filter(
          (m) =>
            m.x! >= Math.min(...xDomain) &&
            m.x! <= Math.max(...xDomain) &&
            m.y! >= Math.min(...yDomain) &&
            m.y! <= Math.max(...yDomain),
        )
      : marks;
    const step = Math.max(1, Math.ceil(inView.length / this.maxPoints));
    this.detailStep = step;
    const shown = step > 1 ? inView.filter((_, i) => i % step === 0) : inView;
    const clip = `${this.uid}-clip`;
    const points = this.heatCells
      ? this.heat(marks, f)
      : shown.map((m, index) => {
          const axis = second.has(m.series ?? '') && y2 ? y2 : f.y;
          // Golden-ratio offsets: spread out, yet the same on every render.
          const turn = index * 2.39996;
          const x = f.x.to(m.x!) + Math.cos(turn) * this.jitter;
          const y = axis.to(this.shownValue(m)) + Math.sin(turn) * this.jitter;
          // Area, not radius, follows the size value.
          const r =
            m.size === undefined
              ? this.radius
              : Math.max(
                  3,
                  Math.sqrt(m.size / (maxSize || 1)) * this.maxRadius,
                );
          const at = names.indexOf(m.series ?? '');
          const shape =
            this.shape === 'auto'
              ? (this.series?.find((s) => s.name === m.series)?.shape ??
                shapes[Math.max(0, at) % shapes.length]!)
              : this.shape;
          const d =
            shape === 'cross'
              ? `M${x - r} ${y - r / 3}h${(r * 2) / 3}v${(-r * 2) / 3}h${(r * 2) / 3}v${(r * 2) / 3}h${(r * 2) / 3}v${(r * 2) / 3}h${(-r * 2) / 3}v${(r * 2) / 3}h${(-r * 2) / 3}v${(-r * 2) / 3}h${(-r * 2) / 3}Z`
              : shapePath(shape, x, y, r);
          const image = this.imageField
            ? (field(m.raw, this.imageField) as string | undefined)
            : undefined;
          const dx = this.errorXField
            ? toNumber(field(m.raw, this.errorXField))
            : null;
          const dy = this.errorYField
            ? toNumber(field(m.raw, this.errorYField))
            : null;
          const label =
            this.pointLabels === 'all' ||
            (this.pointLabels === 'top' && ranked.includes(m)) ||
            (this.pointLabels === 'outliers' && odd.includes(m.key)) ||
            (this.pointLabels === 'selected' && this.selected.includes(m.key));
          const bar = 'stroke:var(--war-color-on-surface);fill:none';
          return this.mark(
            m,
            index,
            svg`${dy ? svg`<path part="error" style=${bar} d="M${x} ${axis.to(m.y! - dy)}V${axis.to(m.y! + dy)}M${x - 4} ${axis.to(m.y! - dy)}h8M${x - 4} ${axis.to(m.y! + dy)}h8"></path>` : ''}
              ${dx ? svg`<path part="error" style=${bar} d="M${f.x.to(m.x! - dx)} ${y}H${f.x.to(m.x! + dx)}M${f.x.to(m.x! - dx)} ${y - 4}v8M${f.x.to(m.x! + dx)} ${y - 4}v8"></path>` : ''}
              ${
                image
                  ? svg`<image class="shape" href=${image} x=${x - r * 2} y=${y - r * 2} width=${r * 4} height=${r * 4}></image>`
                  : svg`<path class="shape" d=${d} style="fill:${this.fill(m, marks.indexOf(m))};fill-opacity:${this.pointOpacity}"></path>`
              }
              ${odd.includes(m.key) ? svg`<circle part="outlier" cx=${x} cy=${y} r=${r + 4} style="fill:none;stroke:var(--war-color-danger);stroke-width:2"></circle>` : ''}
              ${label ? svg`<text aria-hidden="true" x=${x + r + 3} y=${y - r}>${m.label}</text>` : ''}`,
          );
        });
    const before = this.compareData
      ? this.compareData.flatMap((raw) => {
          const name = field(raw, this.keyField) as string;
          const now = marks.find((m) => m.label === name);
          const x = toNumber(field(raw, this.xField));
          const y = toNumber(field(raw, this.yField));
          if (!now || x === null || y === null) return [];
          return [
            svg`<g part="before" aria-hidden="true"><line x1=${f.x.to(x)} y1=${f.y.to(y)} x2=${f.x.to(now.x!)} y2=${f.y.to(now.y!)} style="stroke:var(--war-color-on-surface)" marker-end="url(#${this.uid}-arrow)"></line>
              <circle cx=${f.x.to(x)} cy=${f.y.to(y)} r=${this.radius} style="fill:none;stroke:${now.color}"></circle></g>`,
          ];
        })
      : [];
    const cursor = this.crosshair && this.cursor;
    return [
      svg`<defs><clipPath id=${clip}><rect x=${left - 8} y=${top - 8} width=${right - left + 16} height=${bottom - top + 16}></rect></clipPath>
        <marker id="${this.uid}-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8Z" style="fill:var(--war-color-on-surface)"></path></marker></defs>`,
      ...this.axes(f, box, y2, y2Domain),
      ...(this.marginals ? this.histograms(marks, f) : []),
      svg`<g clip-path="url(#${clip})">${this.overlays(main, f)}${before}${points}
        ${(this.annotations ?? []).map(
          (a) =>
            svg`<g part="annotation"><line class="grid-line" x1=${f.x.to(a.x)} y1=${f.y.to(a.y)} x2=${f.x.to(a.x) + 24} y2=${f.y.to(a.y) - 24}></line>
              <text x=${f.x.to(a.x) + 26} y=${f.y.to(a.y) - 26}>${a.text}</text></g>`,
        )}</g>`,
      ...(step > 1
        ? [
            svg`<text x=${right} y=${top} text-anchor="end">${shown.length} / ${marks.length}</text>`,
          ]
        : []),
      ...(cursor
        ? [
            svg`<g part="crosshair" aria-hidden="true" style="pointer-events:none">
              <line class="grid-line" x1=${cursor[0]} x2=${cursor[0]} y1=${top} y2=${bottom}></line>
              <line class="grid-line" x1=${left} x2=${right} y1=${cursor[1]} y2=${cursor[1]}></line>
              <text x=${cursor[0] + 4} y=${top + 10}>${this.formatX(f.x.from(cursor[0]))}</text>
              <text x=${right - 4} y=${cursor[1] - 4} text-anchor="end">${this.formatValue(Math.round(f.y.from(cursor[1]) * 100) / 100)}</text></g>`,
          ]
        : []),
      ...(this.band
        ? [
            svg`<path part="brush" d="${linePath(this.band)}Z" style="fill:var(--war-color-primary);fill-opacity:0.15;stroke:var(--war-color-primary);pointer-events:none"></path>`,
          ]
        : []),
    ];
  }

  private at(event: MouseEvent): XY {
    const box = this.renderRoot.querySelector('svg')!.getBoundingClientRect();
    return [event.clientX - box.x, event.clientY - box.y];
  }

  /** Selects the points inside a polygon given in drawing pixels. */
  selectWithin(polygon: XY[], add = false): void {
    const f = this.frameBox;
    if (!f || this.selectionMode === 'none') return;
    const found = this.visible()
      .filter((m) => inside([f.x.to(m.x!), f.y.to(m.y!)], polygon))
      .map((m) => m.key);
    this.setSelection(add ? [...new Set([...this.selected, ...found])] : found);
  }

  /** Selects the points whose data coordinates fall in a box. */
  selectRange(x: XY, y: XY): void {
    this.setSelection(
      this.visible()
        .filter(
          (m) => m.x! >= x[0] && m.x! <= x[1] && m.y! >= y[0] && m.y! <= y[1],
        )
        .map((m) => m.key),
    );
  }

  private readonly down = (event: PointerEvent) => {
    const target = event.target as Element;
    if (!target.closest?.('svg')) return;
    const key = target.closest<SVGElement>('.mark')?.dataset['key'];
    if (!(this.zoomable || this.brush || (this.editablePoints && key))) return;
    this.gesture = {
      start: this.at(event),
      key,
      view: { x: this.frameBox.xDomain, y: this.frameBox.yDomain },
      dragged: false,
    };
  };

  private readonly move = (event: PointerEvent) => {
    if (!(event.target as Element).closest?.('svg')) return;
    const here = this.at(event);
    if (this.crosshair) this.cursor = here;
    const g = this.gesture;
    if (!g || !(event.buttons & 1)) return;
    const [x0, y0] = g.start;
    if (Math.hypot(here[0] - x0, here[1] - y0) > 4) g.dragged = true;
    if (!g.dragged) return;
    const f = this.frameBox;
    if (this.editablePoints && g.key) return;
    if (this.brush === 'box')
      this.band = [g.start, [here[0], y0], here, [x0, here[1]]];
    else if (this.brush === 'lasso')
      this.band = [...(this.band ?? [g.start]), here];
    else if (this.zoomable && g.view) {
      const from = scale(this.xType, g.view.x!, [f.left, f.right]);
      const up = scale(this.yType, g.view.y!, [f.bottom, f.top]);
      const dx = here[0] - x0;
      const dy = here[1] - y0;
      this.setView({
        x: [from.from(f.left - dx), from.from(f.right - dx)],
        y: [up.from(f.bottom - dy), up.from(f.top - dy)],
      });
    }
  };

  private readonly release = (event: PointerEvent) => {
    const g = this.gesture;
    if (!g?.dragged) return;
    if (this.editablePoints && g.key) {
      const [x, y] = this.at(event);
      const round = (v: number) => Math.round(v * 10) / 10;
      this.movePoint(
        g.key,
        round(this.frameBox.x.from(x)),
        round(this.frameBox.y.from(y)),
      );
    } else if (this.band) this.selectWithin(this.band, event.shiftKey);
    this.band = null;
  };

  private readonly swallow = (event: Event) => {
    // The click that ends a drag must not also select the point under it.
    if (this.gesture?.dragged) event.stopPropagation();
    this.gesture = null;
  };

  private readonly wheel = (event: WheelEvent) => {
    if (!this.zoomable || !(event.target as Element).closest?.('svg')) return;
    event.preventDefault();
    this.zoom(event.deltaY < 0 ? 1.2 : 1 / 1.2, this.at(event));
  };

  private readonly keys = (event: KeyboardEvent) => {
    if (this.zoomable && ['+', '-', '0'].includes(event.key)) {
      event.preventDefault();
      if (event.key === '0') this.resetView();
      else this.zoom(event.key === '+' ? 1.25 : 0.8);
    }
  };

  override connectedCallback(): void {
    super.connectedCallback();
    const root = this.renderRoot as ShadowRoot;
    const listeners = [
      ['pointerdown', this.down],
      ['pointermove', this.move],
      ['pointerup', this.release],
      ['click', this.swallow],
      ['wheel', this.wheel],
      ['keydown', this.keys],
    ] as const;
    for (const [name, run] of listeners)
      root.addEventListener(name, run as EventListener, true);
    this.disposables.add(() => {
      for (const [name, run] of listeners)
        root.removeEventListener(name, run as EventListener, true);
    });
  }

  /** The tokens of the theme in use as CSS custom properties, with contrast data. */
  exportTokens(scope = ':root'): string {
    const dark = this.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-color-scheme: dark)',
    ).matches;
    const name =
      this.theme === 'auto' || !this.theme
        ? dark
          ? 'dark'
          : 'light'
        : this.theme;
    const css = exportTokens(name, scope);
    const palette =
      (themes as Record<string, Record<string, string>>)[name] ?? {};
    const ratio = contrast(palette['on-surface'], palette['surface']);
    return ratio
      ? `/* contrast on-surface on surface: ${ratio.toFixed(2)}:1 */\n${css}`
      : css;
  }

  /** What a strict content policy cares about: style elements and attributes. */
  styleReport(): {
    styleElements: number;
    adoptedSheets: number;
    styleAttributes: number;
    nonce: string;
  } {
    const root = this.renderRoot as ShadowRoot;
    return {
      styleElements: root.querySelectorAll('style').length,
      adoptedSheets: root.adoptedStyleSheets?.length ?? 0,
      styleAttributes: root.querySelectorAll('[style]').length,
      nonce: this.nonce,
    };
  }

  protected override updated(): void {
    const node = this.renderRoot.querySelector<SVGSVGElement>('svg');
    if (node)
      node.style.touchAction =
        this.zoomable || this.brush || this.editablePoints ? 'none' : '';
    // Only the text parts follow the mode: the plot keeps its geometry so
    // it is never cut off.
    const mode = this.writingMode === 'horizontal-tb' ? '' : this.writingMode;
    for (const part of this.renderRoot.querySelectorAll<HTMLElement>(
      'figure > :not(.body), button, table, [part="legend"]',
    ))
      part.style.writingMode = mode;
    this.style.lineHeight = this.textLineHeight;
    if (node) node.style.writingMode = 'horizontal-tb';
    for (const style of this.renderRoot.querySelectorAll('style'))
      if (this.nonce) style.setAttribute('nonce', this.nonce);
  }
}

defineWarElement('scatter-chart', WarScatterChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-scatter-chart': WarScatterChart;
  }
}
