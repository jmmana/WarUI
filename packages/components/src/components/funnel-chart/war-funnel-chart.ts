import {
  nothing,
  svg,
  type PropertyDeclarations,
  type SVGTemplateResult,
} from 'lit';
import { defineWarElement } from '../../base/registration.js';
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
  fitLabel,
  funnelMetrics,
  type FunnelOverflow,
  type WarFunnelChartStageMetric,
} from './funnel-metrics.js';

export type WarFunnelChartVariant = 'funnel' | 'pyramid' | 'bars';

export interface WarFunnelChartStageContext {
  mark: WarChartMark;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Path of the built-in shape. */
  path: string;
}

/**
 * Funnel, pyramid and conversion bar chart. Stages keep the given order unless
 * `sort` is set.
 *
 * @element war-funnel-chart
 * @fires {CustomEvent} war-item-click - A stage was activated (cancelable).
 * @fires {CustomEvent} war-item-hover - The pointer entered a stage.
 * @fires {CustomEvent} war-item-menu - Context menu of a stage was requested (cancelable).
 * @fires {CustomEvent} war-selection-change - The selection changed.
 * @fires {CustomEvent} war-legend-toggle - A stage is about to be shown or hidden (cancelable).
 * @fires {CustomEvent} war-drill - The drill path changed.
 * @fires {CustomEvent} war-data-warning - The data has problems.
 * @fires {CustomEvent} war-data-error - Records could not be used.
 * @fires {CustomEvent} war-load - `source` delivered records.
 * @fires {CustomEvent} war-frame-change - The shown period changed.
 * @fires {CustomEvent} war-theme-change - The theme changed.
 * @slot header - Content above the chart.
 * @slot footer - Content below the chart.
 * @csspart mark - One stage.
 * @csspart stage-label - The text of a stage.
 * @csspart dropoff - The lost part of a stage.
 * @csspart legend - The legend.
 * @csspart tooltip - The tooltip.
 * @csspart table - The data table.
 * @cssprop --war-chart-color-1 - First stage colour (up to 12).
 */
export class WarFunnelChart extends WarChartElement {
  static override properties: PropertyDeclarations = {
    idField: { type: String, attribute: 'id-field' },
    targetField: { type: String, attribute: 'target-field' },
    weightField: { type: String, attribute: 'weight-field' },
    iconField: { type: String, attribute: 'icon-field' },
    segmentsField: { type: String, attribute: 'segments-field' },
    variant: { type: String, reflect: true },
    horizontal: { type: Boolean },
    reverse: { type: Boolean },
    heights: { type: String },
    sizing: { type: String },
    gap: { type: Number },
    connectors: { type: Boolean },
    curved: { type: Boolean },
    minSize: { type: Number, attribute: 'min-size' },
    neck: { type: Number },
    dropoff: { type: Boolean },
    labels: { type: String },
    labelTemplate: { type: String, attribute: 'label-template' },
    labelStages: { attribute: false },
    labelOverflow: { type: String, attribute: 'label-overflow' },
    leaderLines: { type: Boolean, attribute: 'leader-lines' },
    annotations: { attribute: false },
    bottleneck: { type: Number },
    percentInput: { type: Boolean, attribute: 'percent-input' },
    percentPrecision: { type: Number, attribute: 'percent-precision' },
    compare: { type: String },
    total: { type: Number },
    stages: { attribute: false },
    renderStage: { attribute: false },
  };

  declare idField: string;
  declare targetField: string;
  /** Multiplies each stage value, for example by deal value. */
  declare weightField: string;
  declare iconField: string;
  /** Record of category to value, drawn as coloured parts of the stage. */
  declare segmentsField: string;
  declare variant: WarFunnelChartVariant;
  declare horizontal: boolean;
  /** Draws the last stage first. */
  declare reverse: boolean;
  declare heights: 'equal' | 'value';
  /** With `area`, the area of equal-height bars follows the value. */
  declare sizing: 'width' | 'area';
  declare gap: number;
  declare connectors: boolean;
  declare curved: boolean;
  /** Smallest drawn width in pixels. */
  declare minSize: number;
  /** Number of final stages drawn with one narrow width. */
  declare neck: number;
  declare dropoff: boolean;
  declare labels: 'inside' | 'beside' | 'none';
  /** Uses `{name}`, `{value}`, `{ofFirst}`, `{step}` and `{lost}`. */
  declare labelTemplate: string;
  /** Keys of the only stages that get a label. */
  declare labelStages: string[] | undefined;
  /**
   * What happens to a label that does not fit its stage: `shrink`, `truncate`,
   * `outside` or `tooltip`, several separated by spaces and tried in order.
   */
  declare labelOverflow: string;
  /** Joins labels moved outside to their stage with a line. */
  declare leaderLines: boolean;
  declare annotations: { key: string; text: string }[] | undefined;
  /** Flags stages whose step conversion is below this percentage. */
  declare bottleneck: number;
  /** Values are percentages of `total`. */
  declare percentInput: boolean;
  declare percentPrecision: number;
  declare compare: 'overlay' | 'side';
  /** Count of the first stage when values are percentages. */
  declare total: number | undefined;
  /** First and last stage index to show. */
  declare stages: [number, number] | undefined;
  declare renderStage:
    ((stage: WarFunnelChartStageContext) => string) | undefined;

  private warnings: string[] = [];
  private reported = '';
  private metrics: WarFunnelChartStageMetric[] = [];

  constructor() {
    super();
    this.idField = 'id';
    this.targetField = 'target';
    this.weightField = '';
    this.iconField = '';
    this.segmentsField = '';
    this.variant = 'funnel';
    this.horizontal = false;
    this.reverse = false;
    this.heights = 'equal';
    this.sizing = 'width';
    this.gap = 2;
    this.connectors = false;
    this.curved = false;
    this.minSize = 12;
    this.neck = 0;
    this.dropoff = false;
    this.labels = 'inside';
    this.labelTemplate = '{name}: {value}';
    this.labelOverflow = '';
    this.leaderLines = true;
    this.bottleneck = 0;
    this.percentInput = false;
    this.percentPrecision = 1;
    this.compare = 'overlay';
    this.legend = 'none';
    this.height = 300;
  }

  /** Problems found in the current stages. */
  getWarnings(): string[] {
    return [...this.warnings];
  }

  /** Conversion, share and loss of every shown stage. */
  getMetrics(): WarFunnelChartStageMetric[] {
    return this.metrics.map((m) => ({ ...m }));
  }

  /** Stage values if the step conversion into `key` were `percent`. */
  forecast(
    key: string,
    percent: number,
  ): { key: string; label: string; value: number }[] {
    const at = this.metrics.findIndex((m) => m.key === key);
    let previous = 0;
    return this.metrics.map((m, i) => {
      const rate = i === at ? percent : m.step;
      previous = i === 0 || i < at ? m.value : (previous * rate) / 100;
      return { key: m.key, label: m.label, value: Math.round(previous) };
    });
  }

  protected override buildMarks(records: unknown[]): WarChartMark[] {
    this.warnings = [];
    let marks = this.readRecords(records);
    marks.forEach((m, i) => {
      const id = field(m.raw, this.idField) as string | undefined;
      m.key = String(id ?? m.label);
      if (!Number.isFinite(m.value)) {
        this.warnings.push(`${m.label}: no value`);
        m.value = 0;
      }
      if (m.value < 0) {
        this.warnings.push(`${m.label}: negative value`);
        m.value = 0;
      }
      if (this.percentInput && this.total)
        m.value = (m.value / 100) * this.total;
      if (this.weightField)
        m.value *= toNumber(field(m.raw, this.weightField)) ?? 0;
      m.color = this.colorFor(m, i);
    });
    marks = this.sortMarks(marks);
    marks.forEach((m, i) => {
      if (i && m.value > marks[i - 1]!.value)
        this.warnings.push(`${m.label}: larger than the stage before`);
    });
    if (this.stages) marks = marks.slice(this.stages[0], this.stages[1] + 1);
    const shown = marks.filter((m) => !this.hiddenKeys.includes(m.key));
    this.metrics = funnelMetrics(shown);
    this.metrics.forEach((metric, i) => (shown[i]!.percent = metric.ofFirst));
    const report = this.warnings.join('\n');
    if (report && report !== this.reported)
      this.emit('data-warning', { warnings: this.getWarnings() });
    this.reported = report;
    return marks;
  }

  /** Total entered, completed and lost. */
  getTotals(): { entered: number; completed: number; lost: number } {
    const entered = this.metrics[0]?.value ?? 0;
    const completed = this.metrics.at(-1)?.value ?? 0;
    return { entered, completed, lost: Math.max(0, entered - completed) };
  }

  protected override legendKey(mark: WarChartMark): string {
    return mark.key;
  }

  private metric(key: string): WarFunnelChartStageMetric | undefined {
    return this.metrics.find((m) => m.key === key);
  }

  private percent(value: number): string {
    return this.formatPercent(value, this.percentPrecision);
  }

  /** The label of a stage, fitted into its width by `labelOverflow`. */
  private stageLabel(
    mark: WarChartMark,
    slow: boolean,
    rect: { x: number; width: number },
    lx: number,
    ly: number,
    ty: number,
    start: boolean,
    box: ChartBox,
  ) {
    const full = `${slow ? '⚠ ' : ''}${this.labelOf(mark)}`;
    const strategies = this.labelOverflow
      .split(/\s+/)
      .filter((s): s is FunnelOverflow =>
        ['shrink', 'truncate', 'outside', 'tooltip'].includes(s),
      );
    const fit =
      this.labelOverflow && !start
        ? fitLabel(full, rect.width - 8, strategies)
        : fitLabel(full, Infinity, []);
    if (fit.hidden) return svg`<title>${full}</title>`;
    const rtl = this.direction === 'rtl';
    const outside = fit.outside && !this.horizontal;
    const x = outside ? (rtl ? 4 : box.width - 4) : lx;
    const y = outside ? ty : ly;
    return svg`${
      outside && this.leaderLines
        ? svg`<path part="leader" aria-hidden="true" d="M${rtl ? rect.x : rect.x + rect.width} ${ty}L${rtl ? x + 4 : x - 4} ${ty}" fill="none" stroke="var(--war-color-on-surface)" stroke-width="1" opacity="0.6"></path>`
        : nothing
    }<text part="stage-label" aria-hidden="true" x=${x} y=${y} dominant-baseline="middle"
      text-anchor=${outside ? (rtl ? 'start' : 'end') : start ? 'start' : 'middle'}
      font-size=${fit.scale === 1 ? nothing : `${fit.scale}em`}
      paint-order="stroke" stroke="var(--war-color-surface)" stroke-width="3px">${fit.text}${fit.by === 'truncate' ? svg`<title>${full}</title>` : nothing}</text>`;
  }

  /** The label of a stage, from `labelTemplate`. */
  private labelOf(mark: WarChartMark): string {
    const m = this.metric(mark.key)!;
    const fields: Record<string, string> = {
      name: mark.label,
      value: this.formatValue(mark.value),
      ofFirst: this.percent(m.ofFirst),
      step: this.percent(m.step),
      lost: this.formatValue(m.lost),
    };
    return this.labelTemplate.replace(
      /\{(\w+)\}/g,
      (all, name: string) =>
        fields[name] ?? String((field(mark.raw, name) as string) ?? all),
    );
  }

  private targetOf(mark: WarChartMark): number | null {
    return toNumber(field(mark.raw, this.targetField));
  }

  protected override describe(mark: WarChartMark): string {
    const m = this.metric(mark.key)!;
    const target = this.targetOf(mark);
    const slow = this.bottleneck && m.step < this.bottleneck;
    return `${mark.label}: ${this.formatValue(mark.value)}, ${this.percent(m.ofFirst)} of first, ${this.percent(m.step)} of previous${target === null ? '' : `, target ${this.formatValue(target)}`}${slow ? ', bottleneck' : ''}${this.delta(mark)}`;
  }

  protected override tooltipContent(mark: WarChartMark): unknown {
    return this.tooltipFormat ? this.tooltipFormat(mark) : this.describe(mark);
  }

  override getTableData(): WarChartTableData {
    const compare = !!this.compareData;
    const round = (v: number) =>
      Math.round(v * 10 ** this.percentPrecision) / 10 ** this.percentPrecision;
    return {
      header: [
        this.text.item,
        this.text.value,
        '% of first',
        '% of previous',
        'Lost',
        ...(compare ? [this.text.previous] : []),
      ],
      rows: this.visible().map((mark) => {
        const m = this.metric(mark.key)!;
        return {
          key: mark.key,
          datum: mark.raw,
          category: mark.label,
          values: [
            mark.value,
            round(m.ofFirst),
            round(m.step),
            m.lost,
            ...(compare ? [this.compareValue(mark) ?? null] : []),
          ],
        };
      }),
    };
  }

  protected override draw(
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult[] {
    const count = marks.length;
    if (!count) return [];
    const flat = this.horizontal;
    // `main` runs along the stages, `cross` across them.
    const mainSize = flat ? box.width : box.height;
    const room = flat ? box.height : box.width;
    const beside = this.labels === 'beside';
    const crossSize = beside
      ? room * 0.55
      : this.compareData && this.compare === 'side'
        ? room * 0.46
        : room;
    const rtl = this.direction === 'rtl';
    const centre = beside
      ? rtl
        ? room - crossSize / 2
        : crossSize / 2
      : this.compareData && this.compare === 'side'
        ? room * 0.27
        : room / 2;
    const values = marks.map((m) => this.shownValue(m));
    const earlier = marks.map((m) => this.compareValue(m) ?? 0);
    const targets = marks.map((m) => this.targetOf(m) ?? 0);
    const max = Math.max(...values, ...earlier, ...targets, 1e-9);
    const size = (value: number, i: number) => {
      const share = Math.max(0, value) / max;
      // With width and height both following the square root, area follows value.
      const scaled = this.sizing === 'area' ? Math.sqrt(share) : share;
      const own = Math.max(this.minSize, scaled * (crossSize - 8));
      if (!this.neck || i < count - this.neck) return own;
      return Math.max(
        this.minSize,
        (values[count - this.neck]! / max) * (crossSize - 8),
      );
    };
    const gap = this.connectors ? Math.max(this.gap, 18) : this.gap;
    const usable = mainSize - gap * (count - 1);
    const sum = values.reduce((a, b) => a + b, 0) || 1;
    const roots = values.reduce((a, b) => a + Math.sqrt(b), 0) || 1;
    const length = (i: number) =>
      this.sizing === 'area'
        ? Math.max(14, (Math.sqrt(values[i]!) / roots) * usable)
        : this.heights === 'value'
          ? Math.max(14, (values[i]! / sum) * usable)
          : usable / count;
    const lengths = marks.map((_, i) => length(i));
    const scale = usable / lengths.reduce((a, b) => a + b, 0);
    const point = (main: number, cross: number) =>
      flat ? `${rtl ? box.width - main : main} ${cross}` : `${cross} ${main}`;
    const shape = (
      from: number,
      to: number,
      top: number,
      bottom: number,
    ): string => {
      const a = [centre - top / 2, centre + top / 2];
      const b = [centre - bottom / 2, centre + bottom / 2];
      const mid = (from + to) / 2;
      return this.curved
        ? `M${point(from, a[0]!)}L${point(from, a[1]!)}C${point(mid, a[1]!)} ${point(mid, b[1]!)} ${point(to, b[1]!)}L${point(to, b[0]!)}C${point(mid, b[0]!)} ${point(mid, a[0]!)} ${point(from, a[0]!)}Z`
        : `M${point(from, a[0]!)}L${point(from, a[1]!)}L${point(to, b[1]!)}L${point(to, b[0]!)}Z`;
    };
    const widths = values.map(size);
    let cursor = 0;
    const out: SVGTemplateResult[] = [];
    marks.forEach((mark, index) => {
      const len = lengths[index]! * scale;
      const place = this.reverse ? mainSize - cursor - len : cursor;
      cursor += len + gap;
      let top = widths[index]!;
      let bottom = top;
      if (this.variant === 'funnel') bottom = widths[index + 1] ?? top;
      if (this.variant === 'pyramid') {
        top = widths[widths.length - 1 - index]!;
        bottom = top;
      }
      if (this.reverse) [top, bottom] = [bottom, top];
      const path = shape(place, place + len, top, bottom);
      const wide = Math.max(top, bottom);
      const rect = flat
        ? {
            x: rtl ? box.width - place - len : place,
            y: centre - wide / 2,
            width: len,
            height: wide,
          }
        : { x: centre - wide / 2, y: place, width: wide, height: len };
      const metric = this.metric(mark.key)!;
      const slow = this.bottleneck > 0 && metric.step < this.bottleneck;
      const d = this.renderStage?.({ mark, path, ...rect }) ?? path;
      const segments = this.segmentsField
        ? Object.entries(
            (field(mark.raw, this.segmentsField) as Record<string, number>) ??
              {},
          )
        : [];
      const whole = segments.reduce((s, [, v]) => s + v, 0) || 1;
      let offset = centre - top / 2;
      const parts = segments.map(([name, value], i) => {
        const part = (value / whole) * top;
        const at = offset;
        offset += part;
        return svg`<path part="segment" d="M${point(place, at)}L${point(place, at + part)}L${point(place + len, at + part)}L${point(place + len, at)}Z" fill="${seriesColor(i)}" stroke="var(--war-color-surface)"><title>${name}: ${this.formatValue(value)}</title></path>`;
      });
      if (this.dropoff && index && metric.lost) {
        const before = widths[index - 1]!;
        out.push(
          svg`<path part="dropoff" aria-hidden="true" d=${shape(place, place + len, before, before)} fill="var(--war-color-danger)" fill-opacity="0.12" stroke="var(--war-color-danger)" stroke-dasharray="3 3"></path>`,
        );
      }
      const mid = place + len / 2;
      const [tx, ty] = flat
        ? [rtl ? box.width - mid : mid, centre]
        : [centre, mid];
      const [lx, ly] = beside
        ? flat
          ? [tx, box.height - 8 - (index % 2) * 14]
          : [rtl ? room - crossSize - 6 : crossSize + 6, ty]
        : [tx, ty];
      const labelled =
        this.labels !== 'none' &&
        (!this.labelStages || this.labelStages.includes(mark.key));
      const icon = this.iconField
        ? (field(mark.raw, this.iconField) as string | undefined)
        : undefined;
      out.push(
        this.mark(
          mark,
          index,
          svg`<path class="shape" d=${d} fill=${this.fill(mark, index)} stroke=${slow ? 'var(--war-color-danger)' : nothing} stroke-width=${slow ? '4px' : nothing}></path>
            ${parts}
            ${icon ? svg`<image href=${icon} x=${rect.x + 4} y=${rect.y + rect.height / 2 - 8} width="16" height="16"></image>` : ''}
            ${
              labelled
                ? this.stageLabel(
                    mark,
                    slow,
                    rect,
                    lx,
                    ly,
                    ty,
                    beside && !flat,
                    box,
                  )
                : ''
            }`,
        ),
      );
      const before = this.compareValue(mark);
      if (before !== undefined) {
        const w = Math.max(this.minSize, (before / max) * (crossSize - 8));
        if (this.compare === 'overlay')
          out.push(
            svg`<path part="ghost" aria-hidden="true" d=${shape(place, place + len, w, w)} fill="none" stroke="var(--war-color-on-surface)" stroke-dasharray="5 3"></path>`,
          );
        else if (!flat)
          out.push(
            svg`<g part="ghost" aria-hidden="true"><rect x=${room * 0.76 - w / 2} y=${place} width=${w} height=${len} fill="${mark.color}" opacity="0.45"></rect>
              <text x=${room * 0.76} y=${mid} text-anchor="middle" dominant-baseline="middle">${this.formatValue(before)}</text></g>`,
          );
      }
      const target = this.targetOf(mark);
      if (target !== null && !flat) {
        const w = (target / max) * (crossSize - 8);
        out.push(
          svg`<path part="target" aria-hidden="true" d="M${centre - w / 2} ${place + 2}v${len - 4}M${centre + w / 2} ${place + 2}v${len - 4}" stroke="var(--war-color-on-surface)" stroke-width="3"></path>`,
        );
      }
      if (this.connectors && index < count - 1) {
        const at = place + (this.reverse ? -gap / 2 : len + gap / 2);
        const next = this.metrics[index + 1];
        const [cx, cy] = flat ? [rtl ? box.width - at : at, 12] : [centre, at];
        out.push(
          svg`<text part="connector" x=${cx} y=${cy} text-anchor="middle" dominant-baseline="middle">${flat ? '→' : this.reverse ? '↑' : '↓'} ${next ? this.percent(next.step) : ''}</text>`,
        );
      }
      for (const note of this.annotations ?? []) {
        if (note.key !== mark.key) continue;
        out.push(
          svg`<text part="annotation" x=${flat ? tx : box.width - 4} y=${flat ? 12 : ty} text-anchor=${flat ? 'middle' : rtl ? 'start' : 'end'} dominant-baseline="middle" font-style="italic">${note.text}</text>`,
        );
      }
    });
    return out;
  }
}

defineWarElement('funnel-chart', WarFunnelChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-funnel-chart': WarFunnelChart;
  }
}
