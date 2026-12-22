import { en } from '@warlockcode/warui-core/i18n/messages/funnel-chart';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { resolveFunnelUpdate, syncFunnelExtras } from './funnel-extras.js';
import { type PropertyDeclarations, type PropertyValues, type SVGTemplateResult } from 'lit';
import { createFunnelTableData } from './funnel-chart-table.js';
import { renderFunnel } from './funnel-chart-draw.js';
import { getFunnelChartHost } from './funnel-chart-host.js';
import { defineWarElement } from '../../base/registration.js';
import { field, toNumber, WarChartElement, type ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark, WarChartTableData } from '../chart-kit/chart-types.js';
import { computeForecast, funnelMetrics, type WarFunnelChartStageMetric } from './funnel-metrics.js';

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

registerMessages('funnel-chart', 'en', en);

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

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    syncFunnelExtras(this);
  }

  protected override getUpdateComplete(): Promise<boolean> {
    const next = () => super.getUpdateComplete();
    return resolveFunnelUpdate(next(), next);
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
    return computeForecast(this.metrics, key, percent);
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
    const { resolvedLocale } = getFunnelChartHost(this);
    const read = (key: string, values?: Record<string, string>) =>
      lookupMessage(key, resolvedLocale, values);
    const summary = read('funnelChartSummary', {
      label: mark.label,
      value: this.formatValue(mark.value),
      first: this.percent(m.ofFirst),
      previous: this.percent(m.step),
    });
    const goal = target === null ? '' : read('funnelChartTarget', { value: this.formatValue(target) });
    return `${summary}${goal}${slow ? read('funnelChartBottleneck') : ''}${this.delta(mark)}`;
  }

  protected override tooltipContent(mark: WarChartMark): unknown {
    return this.tooltipFormat ? this.tooltipFormat(mark) : this.describe(mark);
  }

  override getTableData(): WarChartTableData {
    return createFunnelTableData(getFunnelChartHost(this));
  }

  protected override draw(
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult[] {
    return renderFunnel(getFunnelChartHost(this), marks, box);
  }
}

defineWarElement('funnel-chart', WarFunnelChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-funnel-chart': WarFunnelChart;
  }
}
