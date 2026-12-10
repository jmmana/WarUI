import {
  html,
  nothing,
  svg,
  type PropertyDeclarations,
  type SVGTemplateResult,
} from 'lit';
import { cssomStyle, cssomText } from '../../base/cssom-style.js';
import { defineWarElement } from '../../base/registration.js';
import { niceTicks } from '../bar-chart/bar-chart-layout.js';
import {
  field,
  seriesColor,
  toNumber,
  WarChartElement,
  type ChartBox,
} from '../chart-kit/chart-element.js';
import type {
  WarChartMark,
  WarChartTableData,
} from '../chart-kit/chart-types.js';
import {
  linePath,
  shapePath,
  type WarSparklineShape,
} from '../sparkline/sparkline-core.js';
import {
  clampView,
  placeLabels,
  polarPoint,
  polygonArea,
  position,
  smoothClosed,
} from './radar-math.js';

export interface WarRadarChartIndicator {
  name: string;
  min?: number;
  max?: number;
  unit?: string;
  /** Lower is better: the minimum sits on the outer ring. */
  inverted?: boolean;
  scale?: 'linear' | 'log' | 'sqrt';
  /** Names of ordinal values, lowest first. */
  levels?: string[];
  target?: number;
  /** Consecutive axes of one group share a band outside the rings. */
  group?: string;
  /** Image drawn at the end of the axis. */
  icon?: string;
}

export interface WarRadarChartSeries {
  name: string;
  /** In indicator order, or by indicator name. */
  values: unknown[] | Record<string, unknown>;
  color?: string;
  dashed?: boolean;
  fill?: boolean;
  shape?: WarSparklineShape;
}

export interface WarRadarChartZone {
  from: number;
  to: number;
  color: string;
  label?: string;
}

export interface WarRadarChartScore {
  name: string;
  total: number;
  average: number;
  area: number;
}

export type WarRadarChartPreset = Record<string, unknown>;

const closed = (points: [number, number][]) => `${linePath(points)}Z`;

const presets = new Map<string, WarRadarChartPreset>([
  ['skills', { min: 0, max: 5, rings: 5, grid: 'polygon' }],
  ['percent', { min: 0, max: 100, rings: 4, unit: '%' }],
  ['wheel', { min: 0, max: 10, rings: 10, grid: 'circle', variant: 'bars' }],
]);

/**
 * Radar (spider) and polar bar chart. Axes are listed clockwise from twelve
 * o'clock; each series is one polygon.
 *
 * @element war-radar-chart
 * @fires {CustomEvent} war-item-click - A vertex was activated (cancelable).
 * @fires {CustomEvent} war-item-hover - The pointer entered a vertex.
 * @fires {CustomEvent} war-item-menu - Context menu of a vertex was requested (cancelable).
 * @fires {CustomEvent} war-selection-change - The selection changed.
 * @fires {CustomEvent} war-legend-toggle - A series is about to be shown or hidden (cancelable).
 * @fires {CustomEvent} war-value-input - A value was changed by the user.
 * @fires {CustomEvent} war-data-warning - The data has problems.
 * @fires {CustomEvent} war-data-error - Records could not be used.
 * @fires {CustomEvent} war-load - `source` delivered records.
 * @fires {CustomEvent} war-frame-change - The shown period changed.
 * @fires {CustomEvent} war-theme-change - The theme changed.
 * @slot header - Content above the chart.
 * @slot footer - Content below the chart.
 * @csspart mark - One vertex.
 * @csspart series - The polygon of a series.
 * @csspart grid - Rings and spokes.
 * @csspart axis-label - One axis name.
 * @csspart legend - The legend.
 * @csspart tooltip - The tooltip.
 * @csspart table - The data table.
 * @cssprop --war-chart-color-1 - First series colour (up to 12).
 * @cssprop --war-chart-grid-color - Ring and spoke colour.
 */
export class WarRadarChart extends WarChartElement {
  static override properties: PropertyDeclarations = {
    avoidOverlap: { type: Boolean, attribute: 'avoid-overlap' },
    axisPriority: { attribute: false },
    zoom: { type: Number },
    pan: { attribute: false },
    zoomControls: { type: Boolean, attribute: 'zoom-controls' },
    indicators: { attribute: false },
    series: { attribute: false },
    preset: { type: String },
    min: { type: Number },
    max: { type: Number },
    rings: { type: Number },
    grid: { type: String },
    bands: { type: Boolean },
    noSpokes: { type: Boolean, attribute: 'no-spokes' },
    startAngle: { type: Number, attribute: 'start-angle' },
    counterClockwise: { type: Boolean, attribute: 'counter-clockwise' },
    curve: { type: String },
    fillOpacity: { type: Number, attribute: 'fill-opacity' },
    markerSize: { type: Number, attribute: 'marker-size' },
    nullHandling: { type: String, attribute: 'null-handling' },
    scaling: { type: String },
    stacked: { type: Boolean },
    variant: { type: String },
    average: { type: Boolean },
    range: { type: Boolean },
    references: { attribute: false },
    zones: { attribute: false },
    valueLabels: { type: String, attribute: 'value-labels' },
    annotations: { attribute: false },
    editable: { type: Boolean },
    step: { type: Number },
  };

  /** Moves, wraps or hides axis labels that would overlap. */
  declare avoidOverlap: boolean;
  /** Priority per axis name for `avoidOverlap`; higher stays visible. */
  declare axisPriority: Record<string, number> | undefined;
  /** Magnification of the drawing, 1 to 8. */
  declare zoom: number;
  /** Offset of the view from the centre, in pixels. */
  declare pan: [number, number];
  /** Shows zoom buttons and a mini overview. */
  declare zoomControls: boolean;
  declare indicators: WarRadarChartIndicator[] | undefined;
  declare series: WarRadarChartSeries[] | undefined;
  declare preset: string;
  declare min: number | undefined;
  declare max: number | undefined;
  declare rings: number | undefined;
  declare grid: 'polygon' | 'circle' | 'both' | undefined;
  declare bands: boolean;
  declare noSpokes: boolean;
  declare startAngle: number;
  declare counterClockwise: boolean;
  declare curve: 'linear' | 'smooth';
  declare fillOpacity: number;
  declare markerSize: number;
  declare nullHandling: 'gap' | 'zero' | 'skip';
  /** Rescales every axis to 0–100 by its own range, or each series to shares. */
  declare scaling: 'none' | 'minmax' | 'share';
  declare stacked: boolean;
  declare variant: 'polygon' | 'bars' | undefined;
  /** Adds the average polygon of the series. */
  declare average: boolean;
  /** Shades between the lowest and highest series on each axis. */
  declare range: boolean;
  declare references: WarRadarChartSeries[] | undefined;
  declare zones: WarRadarChartZone[] | undefined;
  declare valueLabels: 'all' | 'extremes' | '';
  declare annotations: { axis: string; text: string }[] | undefined;
  declare editable: boolean;
  declare step: number;

  private axes: WarRadarChartIndicator[] = [];
  private warnings: string[] = [];
  private reported = '';
  private readonly edits: { key: string; value: number }[] = [];
  private readonly changed = new Map<string, number>();
  private centre: [number, number, number] = [0, 0, 1];
  private dragging = '';
  private plot: [number, number] = [0, 0];

  constructor() {
    super();
    this.preset = '';
    this.bands = false;
    this.noSpokes = false;
    this.startAngle = 0;
    this.avoidOverlap = false;
    this.axisPriority = undefined;
    this.zoom = 1;
    this.pan = [0, 0];
    this.zoomControls = false;
    this.counterClockwise = false;
    this.curve = 'linear';
    this.fillOpacity = 0.2;
    this.markerSize = 4;
    this.nullHandling = 'gap';
    this.scaling = 'none';
    this.stacked = false;
    this.average = false;
    this.range = false;
    this.valueLabels = '';
    this.editable = false;
    this.step = 1;
    this.height = 300;
  }

  /** Registers named defaults that the `preset` property applies. */
  static registerPreset(name: string, options: WarRadarChartPreset): void {
    presets.set(name, options);
  }

  /** Problems found in the current data. */
  getWarnings(): string[] {
    return [...this.warnings];
  }

  private option<T>(name: string, own: T | undefined, fallback: T): T {
    return (
      own ?? (presets.get(this.preset)?.[name] as T | undefined) ?? fallback
    );
  }

  private seriesList(records: unknown[]): WarRadarChartSeries[] {
    if (this.series?.length) return this.series;
    if (!records.length) return [];
    if (field(records[0], 'values')) return records as WarRadarChartSeries[];
    const marks = this.readRecords(records);
    return [
      {
        name: this.text.value,
        values: Object.fromEntries(marks.map((m) => [m.label, m.value])),
      },
    ];
  }

  private readValue(
    series: WarRadarChartSeries,
    axis: WarRadarChartIndicator,
    index: number,
  ): number | null {
    const raw = Array.isArray(series.values)
      ? series.values[index]
      : series.values?.[axis.name];
    if (axis.levels) {
      const at = axis.levels.indexOf(raw as string);
      if (at >= 0) return at;
    }
    return toNumber(raw);
  }

  protected override buildMarks(records: unknown[]): WarChartMark[] {
    this.warnings = [];
    const series = this.seriesList(records);
    let axes = this.indicators;
    if (!axes?.length) {
      const first = series[0]?.values;
      const names = Array.isArray(first)
        ? first.map((_, i) => String(i + 1))
        : Object.keys(first ?? {});
      axes = names.map((name) => ({ name }));
    }
    this.axes = axes;
    if (series.length && axes.length < 3)
      this.warnings.push('A radar needs at least three axes');
    if (new Set(axes.map((a) => a.name)).size < axes.length)
      this.warnings.push('Duplicate axis names');
    const marks: WarChartMark[] = [];
    series.forEach((s, at) => {
      if (Array.isArray(s.values) && s.values.length !== axes.length)
        this.warnings.push(
          `${s.name}: ${s.values.length} values for ${axes.length} axes`,
        );
      const color = this.colorFor({ key: s.name, color: s.color }, at);
      axes.forEach((axis, i) => {
        const key = `${s.name}/${axis.name}`;
        let value = this.changed.get(key) ?? this.readValue(s, axis, i);
        if (value === null) {
          this.warnings.push(`${s.name}: no value for ${axis.name}`);
          if (this.nullHandling !== 'zero') return;
          value = 0;
        }
        marks.push({
          key,
          label: axis.name,
          series: s.name,
          value,
          color,
          raw: s,
        });
      });
    });
    const report = this.warnings.join('\n');
    if (report && report !== this.reported)
      this.emit('data-warning', { warnings: this.getWarnings() });
    this.reported = report;
    return marks;
  }

  protected override compareValue(mark: WarChartMark): number | undefined {
    if (!this.compareData) return undefined;
    const list = this.compareData as WarRadarChartSeries[];
    const own = field(list[0], 'values')
      ? (list.find((s) => s.name === mark.series) ?? list[0]!)
      : {
          name: '',
          values: Object.fromEntries(
            this.readRecords(list).map((m) => [m.label, m.value]),
          ),
        };
    const index = this.axes.findIndex((a) => a.name === mark.label);
    return this.readValue(own, this.axes[index]!, index) ?? undefined;
  }

  private axisText(axis: WarRadarChartIndicator, value: number): string {
    if (axis.levels) return axis.levels[Math.round(value)] ?? '';
    const text = this.formatValue(value);
    const unit =
      axis.unit ??
      (this.unit
        ? ''
        : (presets.get(this.preset)?.['unit'] as string | undefined));
    return unit ? `${text} ${unit}` : text;
  }

  private axisOf(mark: WarChartMark): WarRadarChartIndicator {
    return this.axes.find((a) => a.name === mark.label)!;
  }

  protected override describe(mark: WarChartMark): string {
    const axis = this.axisOf(mark);
    const target =
      axis.target === undefined
        ? ''
        : `, ${this.axisText(axis, axis.target)} target`;
    return `${mark.series}, ${mark.label}: ${this.axisText(axis, mark.value)}${target}${this.delta(mark)}`;
  }

  protected override tooltipContent(mark: WarChartMark): unknown {
    if (this.tooltipFormat) return this.tooltipFormat(mark);
    const axis = this.axisOf(mark);
    return html`<strong>${mark.label}</strong>${this.visible()
        .filter((m) => m.label === mark.label)
        .map(
          (m) =>
            html`<div>
              <span
                class="swatch"
                style=${cssomStyle({ background: m.color })}
              ></span>
              ${m.series}: <bdi>${this.axisText(axis, m.value)}</bdi>
            </div>`,
        )}`;
  }

  override getTableData(): WarChartTableData {
    const names = [...new Set(this.marks.map((m) => m.series!))];
    return {
      header: [this.text.item, ...names],
      rows: this.axes.map((axis) => ({
        key: axis.name,
        datum: axis,
        category: axis.name,
        values: names.map(
          (name) =>
            this.marks.find((m) => m.key === `${name}/${axis.name}`)?.value ??
            null,
        ),
      })),
    };
  }

  private extent(axis: WarRadarChartIndicator): [number, number] {
    const own = this.marks.filter((m) => m.label === axis.name);
    // With no per-axis limits all axes share one scale.
    const pool = this.scaling === 'minmax' ? own : this.marks;
    const totals = this.stacked
      ? this.axes.map((a) =>
          this.marks
            .filter((m) => m.label === a.name)
            .reduce((s, m) => s + m.value, 0),
        )
      : pool.map((m) => m.value);
    const data = totals.length ? totals : [0];
    const low = this.option('min', this.min, Math.min(0, ...data));
    const high = this.option('max', this.max, Math.max(...data));
    const nice = niceTicks(low, high, this.option('rings', this.rings, 4));
    return [
      axis.min ?? (axis.levels ? 0 : low),
      axis.max ??
        (axis.levels
          ? axis.levels.length - 1
          : this.max === undefined
            ? Math.max(high, nice.at(-1)!)
            : high),
    ];
  }

  /** Distance from the centre, 0 to 1, of a value on an axis. */
  private fraction(axis: WarRadarChartIndicator, value: number): number {
    if (this.scaling === 'share') return value / 100;
    const [low, high] = this.extent(axis);
    return position(value, low, high, axis.scale, axis.inverted);
  }

  private angle(index: number): number {
    const sign = this.counterClockwise !== (this.direction === 'rtl') ? -1 : 1;
    return this.startAngle + (sign * index * 360) / this.axes.length;
  }

  private point(index: number, fraction: number): [number, number] {
    const [cx, cy, r] = this.centre;
    return polarPoint(cx, cy, r * Math.max(0, fraction), this.angle(index));
  }

  private outline(points: [number, number][]): string {
    return this.curve === 'smooth'
      ? smoothClosed(points)
      : `${linePath(points)}Z`;
  }

  private polygon(
    values: (number | null)[],
    color: string,
    options: { fill?: boolean; dashed?: boolean; part?: string },
  ): SVGTemplateResult {
    const points = values.flatMap((v, i) =>
      v === null ? [] : [this.point(i, this.fraction(this.axes[i]!, v))],
    );
    const broken = this.nullHandling === 'gap' && values.includes(null);
    let d = this.outline(points);
    if (broken) {
      // Draw only the edges between neighbouring axes that both have values.
      d = values
        .map((v, i) => {
          const j = (i + 1) % values.length;
          const w = values[j]!;
          return v === null || w === null
            ? ''
            : linePath([
                this.point(i, this.fraction(this.axes[i]!, v)),
                this.point(j, this.fraction(this.axes[j]!, w)),
              ]);
        })
        .join('');
    }
    const fill = options.fill === false || broken ? 'none' : color;
    return svg`<path part=${options.part ?? 'series'} aria-hidden="true" d=${d}
      fill=${fill} fill-opacity=${this.fillOpacity} stroke=${color} stroke-width="var(--war-chart-line-width, 2px)" stroke-dasharray=${options.dashed ? '5 4' : nothing}></path>`;
  }

  private gridLayer(): SVGTemplateResult[] {
    const [cx, cy, r] = this.centre;
    const count = this.option('rings', this.rings, 4);
    const grid = this.option('grid', this.grid, 'polygon');
    const out: SVGTemplateResult[] = [];
    const ring = (f: number) =>
      closed(this.axes.map((_, i) => this.point(i, f)));
    for (const zone of this.zones ?? []) {
      const first = this.axes[0]!;
      const a = this.fraction(first, zone.from);
      const b = this.fraction(first, zone.to);
      out.push(
        svg`<path part="zone" fill-rule="evenodd" d="${ring(b)}${a > 0 ? ring(a) : ''}" fill="${zone.color}" opacity="0.15"><title>${zone.label ?? ''}</title></path>`,
      );
    }
    for (let i = count; i > 0; i--) {
      const f = i / count;
      const shade =
        this.bands && i % 2
          ? 'fill:var(--war-color-border);fill-opacity:0.2'
          : 'fill:none';
      if (grid !== 'polygon')
        out.push(
          svg`<circle part="grid" class="grid-line" cx=${cx} cy=${cy} r=${r * f} style=${cssomText(shade)}></circle>`,
        );
      if (grid !== 'circle')
        out.push(
          svg`<path part="grid" class="grid-line" d=${ring(f)} style=${cssomText(shade)}></path>`,
        );
    }
    const shared =
      this.scaling === 'none' &&
      this.axes.every(
        (a) => a.min === undefined && a.max === undefined && !a.levels,
      );
    if (shared) {
      const [low, high] = this.extent(this.axes[0]!);
      for (let i = 1; i <= count; i++) {
        const [x, y] = this.point(0, i / count);
        out.push(
          svg`<text part="tick" aria-hidden="true" x=${x + 3} y=${y + 10} opacity="0.75" font-size="0.85em">${this.axisText(this.axes[0]!, Math.round((low + ((high - low) * i) / count) * 100) / 100)}</text>`,
        );
      }
    }
    const labelText = (axis: WarRadarChartIndicator) =>
      `${axis.name}${
        shared
          ? ''
          : axis.levels
            ? ` (${axis.levels.at(-1)})`
            : ` (${this.axisText(axis, this.extent(axis)[axis.inverted ? 0 : 1])})`
      }`;
    const placed = this.avoidOverlap
      ? new Map(
          placeLabels(
            this.axes.map((axis, i) => {
              const [lx, ly] = polarPoint(cx, cy, r + 14, this.angle(i));
              const width = labelText(axis).length * 7;
              const side = Math.abs(lx - cx) < 4 ? 0 : lx > cx ? 1 : -1;
              const lean =
                side === 0
                  ? 0
                  : side > 0 === (this.direction === 'ltr')
                    ? 1
                    : -1;
              return {
                id: axis.name,
                x: lx + (lean * width) / 2,
                y: ly,
                width,
                height: 14,
                priority: this.axisPriority?.[axis.name] ?? 0,
              };
            }),
          ).map((p) => [p.id, p]),
        )
      : undefined;
    this.axes.forEach((axis, i) => {
      const [x, y] = this.point(i, 1);
      const [lx, home] = polarPoint(cx, cy, r + 14, this.angle(i));
      const spot = placed?.get(axis.name);
      const ly = spot ? spot.y : home;
      const side = Math.abs(lx - cx) < 4 ? 0 : lx > cx ? 1 : -1;
      const anchor =
        side === 0
          ? 'middle'
          : side > 0 === (this.direction === 'ltr')
            ? 'start'
            : 'end';
      const ends = shared
        ? ''
        : axis.levels
          ? ` (${axis.levels.at(-1)})`
          : ` (${this.axisText(axis, this.extent(axis)[axis.inverted ? 0 : 1])})`;
      if (!this.noSpokes)
        out.push(
          svg`<line part="grid" class="grid-line" x1=${cx} y1=${cy} x2=${x} y2=${y}></line>`,
        );
      if (spot?.hidden) {
        out.push(
          svg`<g part="axis-label axis-label-hidden" data-axis=${axis.name} cursor="pointer"><circle cx=${lx} cy=${home} r="3" fill="currentColor"><title>${axis.name}${ends}</title></circle></g>`,
        );
        return;
      }
      out.push(svg`<g part="axis-label" data-axis=${axis.name} cursor="pointer">
        ${axis.icon ? svg`<image href=${axis.icon} x=${lx - 8} y=${ly - 22} width="16" height="16"></image>` : ''}
        <text x=${lx} y=${ly + 4} text-anchor=${anchor}>${axis.name}${ends}</text></g>`);
    });
    // Coloured arc outside the labels for each run of axes in one group.
    const groups = new Map<string, number[]>();
    this.axes.forEach((a, i) => {
      if (a.group) groups.set(a.group, [...(groups.get(a.group) ?? []), i]);
    });
    [...groups].forEach(([name, indexes], at) => {
      const half = 180 / this.axes.length - 2;
      const from = this.angle(indexes[0]!);
      const to = this.angle(indexes.at(-1)!);
      const points = Array.from({ length: 25 }, (_, k) =>
        polarPoint(
          cx,
          cy,
          r + 4,
          Math.min(from, to) -
            half +
            ((Math.abs(to - from) + 2 * half) * k) / 24,
        ),
      );
      out.push(
        svg`<path part="axis-group" d=${linePath(points)} fill="none" stroke="${seriesColor(at + 2)}" stroke-width="4"><title>${name}</title></path>`,
      );
    });
    return out;
  }

  protected override draw(
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult[] {
    const r = Math.max(
      20,
      Math.min(
        box.height / 2 - 26,
        box.width / 2 - Math.min(90, box.width / 4),
      ),
    );
    this.centre = [box.width / 2, box.height / 2, r];
    this.plot = [box.width, box.height];
    if (!this.axes.length) return [];
    const out = this.gridLayer();
    const names = [...new Set(this.marks.map((m) => m.series!))];
    const shown = names.filter((n) => !this.hiddenKeys.includes(n));
    const total = (axis: string) =>
      marks.filter((m) => m.label === axis).reduce((s, m) => s + m.value, 0);
    const base = new Map<string, number>();
    const drawn = new Map<string, number>();
    for (const mark of marks) {
      let value = this.shownValue(mark);
      if (this.scaling === 'share') {
        const sum = marks
          .filter((m) => m.series === mark.series)
          .reduce((s, m) => s + m.value, 0);
        value = sum ? (value / sum) * 100 : 0;
      }
      if (this.stacked) {
        value += base.get(mark.label) ?? 0;
        base.set(mark.label, value);
      }
      drawn.set(mark.key, value);
    }
    const bars = this.option('variant', this.variant, 'polygon') === 'bars';
    if (this.range && shown.length > 1) {
      const edge = (pick: (...v: number[]) => number) =>
        closed(
          this.axes.map((axis, i) => {
            const values = marks
              .filter((m) => m.label === axis.name)
              .map((m) => m.value);
            return this.point(i, this.fraction(axis, pick(...values)));
          }),
        );
      out.push(
        svg`<path part="range" fill-rule="evenodd" d="${edge(Math.max)}${edge(Math.min)}" fill="var(--war-color-on-surface)" opacity="0.12"></path>`,
      );
    }
    const polygonOf = (name: string) =>
      this.axes.map((a) => drawn.get(`${name}/${a.name}`) ?? null);
    if (!bars)
      for (const name of [...shown].reverse()) {
        const own = marks.find((m) => m.series === name);
        if (!own) continue;
        const raw = own.raw as WarRadarChartSeries;
        out.push(
          this.polygon(polygonOf(name), own.color, {
            fill: raw.fill,
            dashed: raw.dashed,
          }),
        );
      }
    if (this.compareData)
      for (const name of shown) {
        const own = marks.find((m) => m.series === name);
        if (!own) continue;
        out.push(
          this.polygon(
            this.axes.map(
              (a) => this.compareValue({ ...own, label: a.name }) ?? null,
            ),
            own.color,
            { fill: false, dashed: true, part: 'ghost' },
          ),
        );
      }
    if (this.average && shown.length)
      out.push(
        this.polygon(
          this.axes.map(
            (a) =>
              total(a.name) /
              (marks.filter((m) => m.label === a.name).length || 1),
          ),
          'var(--war-color-on-surface)',
          { fill: false, dashed: true, part: 'average' },
        ),
      );
    for (const reference of this.references ?? [])
      out.push(
        this.polygon(
          this.axes.map((a, i) => this.readValue(reference, a, i)),
          reference.color ?? 'var(--war-color-danger)',
          { fill: false, dashed: true, part: 'reference' },
        ),
      );
    this.axes.forEach((axis, i) => {
      if (axis.target === undefined) return;
      const [x, y] = this.point(i, this.fraction(axis, axis.target));
      out.push(
        svg`<path part="target" d=${shapePath('diamond', x, y, 4)} fill="var(--war-color-surface)" stroke="var(--war-color-danger)" stroke-width="2"><title>${this.axisText(axis, axis.target)}</title></path>`,
      );
    });
    const step = 360 / this.axes.length;
    marks.forEach((mark, index) => {
      const i = this.axes.findIndex((a) => a.name === mark.label);
      const value = drawn.get(mark.key)!;
      const f = this.fraction(this.axes[i]!, value);
      const [x, y] = this.point(i, f);
      const at = shown.indexOf(mark.series!);
      const own = marks.filter((m) => m.series === mark.series);
      const raw = mark.raw as WarRadarChartSeries;
      const extreme =
        mark.value === Math.max(...own.map((m) => m.value)) ||
        mark.value === Math.min(...own.map((m) => m.value));
      const label =
        this.valueLabels === 'all' ||
        (this.valueLabels === 'extremes' && extreme);
      let shape: SVGTemplateResult;
      if (bars) {
        const width = (step * 0.8) / shown.length;
        const from = this.angle(i) - step * 0.4 + at * width;
        const arc = Array.from({ length: 9 }, (_, k) =>
          polarPoint(
            this.centre[0],
            this.centre[1],
            r * f,
            from + (width * k) / 8,
          ),
        );
        shape = svg`<path class="shape" d="${linePath([[this.centre[0], this.centre[1]], ...arc])}Z" fill="${this.fill(mark, index)}" fill-opacity="0.85"></path>`;
      } else
        shape = svg`<path class="shape" d=${shapePath(raw.shape ?? (['circle', 'square', 'diamond', 'triangle'] as const)[at % 4]!, x, y, this.markerSize)} fill="${mark.color}"></path>`;
      out.push(
        this.mark(
          mark,
          index,
          svg`${shape}${label ? svg`<text aria-hidden="true" x=${x + 6} y=${y - 6}>${this.axisText(this.axes[i]!, mark.value)}</text>` : ''}`,
        ),
      );
    });
    for (const note of this.annotations ?? []) {
      const i = this.axes.findIndex((a) => a.name === note.axis);
      if (i < 0) continue;
      const [x, y] = this.point(i, 0.6);
      out.push(
        svg`<text part="annotation" x=${x} y=${y} text-anchor="middle" paint-order="stroke" stroke="var(--war-color-surface)" stroke-width="3px">${note.text}</text>`,
      );
    }
    return this.view(out);
  }

  /** The drawing with the current zoom and pan applied. */
  private view(out: SVGTemplateResult[]): SVGTemplateResult[] {
    const [width, height] = this.plot;
    const { zoom, pan } = clampView(this.zoom, this.pan, width, height);
    if (zoom === 1) return out;
    const x = (width * (1 - zoom)) / 2 + pan[0];
    const y = (height * (1 - zoom)) / 2 + pan[1];
    return [
      svg`<g part="view" transform="translate(${x} ${y}) scale(${zoom})">${out}</g>`,
    ];
  }

  /** Zooms in or out, keeping the view inside the drawing. */
  zoomTo(zoom: number): void {
    const next = clampView(zoom, this.pan, this.plot[0], this.plot[1]);
    this.zoom = next.zoom;
    this.pan = next.pan;
    this.emit('zoom-change', { zoom: next.zoom, pan: next.pan });
  }

  /** Moves the view by pixels; works when zoomed in. */
  panBy(dx: number, dy: number): void {
    const next = clampView(
      this.zoom,
      [this.pan[0] + dx, this.pan[1] + dy],
      this.plot[0],
      this.plot[1],
    );
    this.pan = next.pan;
    this.emit('zoom-change', { zoom: next.zoom, pan: next.pan });
  }

  /** Back to the whole chart. */
  resetView(): void {
    this.zoom = 1;
    this.pan = [0, 0];
    this.emit('zoom-change', { zoom: 1, pan: [0, 0] });
  }

  private readonly zoomKey = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === '+' || event.key === '=') this.zoomTo(this.zoom * 1.5);
    else if (event.key === '-') this.zoomTo(this.zoom / 1.5);
    else if (event.key === '0') this.resetView();
    else if (event.shiftKey && event.key.startsWith('Arrow')) {
      const step = 40;
      const by: Record<string, [number, number]> = {
        ArrowLeft: [step, 0],
        ArrowRight: [-step, 0],
        ArrowUp: [0, step],
        ArrowDown: [0, -step],
      };
      this.panBy(...by[event.key]!);
    } else return;
    event.preventDefault();
    event.stopPropagation();
  };

  private renderZoomControls() {
    if (!this.zoomControls) return nothing;
    const text = this.text;
    const [width, height] = this.plot;
    const { zoom, pan } = clampView(this.zoom, this.pan, width, height);
    const mini = 64;
    const scale = mini / (width || 1);
    const view = {
      x: ((width * (zoom - 1)) / 2 - pan[0]) / zoom,
      y: ((height * (zoom - 1)) / 2 - pan[1]) / zoom,
      width: width / zoom,
      height: height / zoom,
    };
    return html`<div
      class="zoom"
      part="zoom-controls"
      role="group"
      aria-label=${text.zoomIn + ' / ' + text.zoomOut}
    >
      <button
        type="button"
        data-action="zoom-in"
        @click=${() => this.zoomTo(this.zoom * 1.5)}
      >
        ${text.zoomIn}
      </button>
      <button
        type="button"
        data-action="zoom-out"
        ?disabled=${zoom === 1}
        @click=${() => this.zoomTo(this.zoom / 1.5)}
      >
        ${text.zoomOut}
      </button>
      <button
        type="button"
        data-action="zoom-reset"
        ?disabled=${zoom === 1}
        @click=${() => this.resetView()}
      >
        ${text.resetView}
      </button>
      <svg
        part="overview"
        role="img"
        aria-label=${text.overview}
        width=${mini}
        height=${Math.round(height * scale)}
        viewBox="0 0 ${width} ${height}"
      >
        <rect
          width=${width}
          height=${height}
          fill="none"
          stroke="currentColor"
          opacity="0.4"
        ></rect>
        <rect
          part="overview-window"
          x=${view.x}
          y=${view.y}
          width=${view.width}
          height=${view.height}
          fill="currentColor"
          fill-opacity="0.2"
          stroke="currentColor"
          stroke-width="4"
        ></rect>
      </svg>
      <output aria-live="polite"
        >${zoom === 1 ? '' : `${Math.round(zoom * 100)}%`}</output
      >
    </div>`;
  }

  override render() {
    return html`${super.render()}${this.renderZoomControls()}`;
  }

  /** Total, average and enclosed area (0 to 1 of the outer ring) per series. */
  getScores(): WarRadarChartScore[] {
    const names = [...new Set(this.visible().map((m) => m.series!))];
    return names.map((name) => {
      const own = this.visible().filter((m) => m.series === name);
      const total = own.reduce((s, m) => s + m.value, 0);
      return {
        name,
        total,
        average: total / (own.length || 1),
        area: polygonArea(
          own.map((m) => this.fraction(this.axisOf(m), m.value)),
        ),
      };
    });
  }

  /** Changes one value, remembering the old one for `undo()`. */
  setValue(series: string, axis: string, value: number): void {
    const key = `${series}/${axis}`;
    const mark = this.marks.find((m) => m.key === key);
    if (!mark) return;
    this.edits.push({ key, value: mark.value });
    this.change(key, value);
  }

  undo(): void {
    const last = this.edits.pop();
    if (last) this.change(last.key, last.value);
  }

  private change(key: string, value: number): void {
    this.changed.set(key, value);
    const [series, axis] = key.split('/');
    this.emit('value-input', { series, axis, value });
    this.requestUpdate();
  }

  /** Selects every point on one axis. */
  selectAxis(axis: string): void {
    this.setSelection(
      this.visible()
        .filter((m) => m.label === axis)
        .map((m) => m.key),
    );
  }

  private nudge(key: string, steps: number): void {
    const mark = this.marks.find((m) => m.key === key)!;
    const axis = this.axisOf(mark);
    const [low, high] = this.extent(axis);
    this.setValue(
      mark.series!,
      mark.label,
      Math.min(high, Math.max(low, mark.value + steps * this.step)),
    );
  }

  private readonly keys = (event: KeyboardEvent) => {
    const key = (event.target as Element).closest?.<SVGElement>('.mark')
      ?.dataset['key'];
    if (!key) return;
    if (this.editable && (event.key === '+' || event.key === '-')) {
      event.preventDefault();
      this.nudge(key, event.key === '+' ? 1 : -1);
      return;
    }
    const down = event.key === 'ArrowDown';
    if (!down && event.key !== 'ArrowUp') return;
    // Up and down move between series on the same axis.
    const [series, axis] = key.split('/');
    const names = [...new Set(this.visible().map((m) => m.series!))];
    const next =
      names[
        (names.indexOf(series!) + (down ? 1 : -1) + names.length) % names.length
      ];
    event.preventDefault();
    event.stopPropagation();
    this.focusItem(`${next}/${axis}`);
  };

  private readonly down = (event: PointerEvent) => {
    const target = event.target as Element;
    const axis = target.closest?.<SVGElement>('[data-axis]')?.dataset['axis'];
    if (axis && this.selectionMode !== 'none') this.selectAxis(axis);
    if (this.editable)
      this.dragging =
        target.closest?.<SVGElement>('.mark')?.dataset['key'] ?? '';
  };

  private readonly move = (event: PointerEvent) => {
    if (!this.dragging || !(event.buttons & 1)) return;
    const mark = this.marks.find((m) => m.key === this.dragging);
    if (!mark) return;
    const box = this.renderRoot.querySelector('svg')!.getBoundingClientRect();
    const [cx, cy, r] = this.centre;
    const i = this.axes.findIndex((a) => a.name === mark.label);
    const [ax, ay] = polarPoint(0, 0, 1, this.angle(i));
    const f =
      ((event.clientX - box.x - cx) * ax + (event.clientY - box.y - cy) * ay) /
      r;
    const [low, high] = this.extent(this.axes[i]!);
    const raw = low + Math.min(1, Math.max(0, f)) * (high - low);
    const next = Math.round(raw / this.step) * this.step;
    if (next !== mark.value) this.setValue(mark.series!, mark.label, next);
  };

  private readonly release = () => {
    this.dragging = '';
  };

  override connectedCallback(): void {
    super.connectedCallback();
    const root = this.renderRoot as ShadowRoot;
    const listeners = [
      ['keydown', this.zoomKey],
      ['keydown', this.keys],
      ['pointerdown', this.down],
      ['pointermove', this.move],
      ['pointerup', this.release],
    ] as const;
    for (const [name, run] of listeners)
      root.addEventListener(name, run as EventListener, true);
    this.disposables.add(() => {
      for (const [name, run] of listeners)
        root.removeEventListener(name, run as EventListener, true);
    });
  }

  protected override updated(): void {
    this.toggleAttribute('zoomed', this.zoom > 1);
    const node = this.renderRoot.querySelector<SVGSVGElement>('svg');
    if (node) node.style.touchAction = this.editable ? 'none' : '';
  }
}

defineWarElement('radar-chart', WarRadarChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-radar-chart': WarRadarChart;
  }
}
