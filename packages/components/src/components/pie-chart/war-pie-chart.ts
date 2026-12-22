import { type ChartBox, WarChartElement } from '../chart-kit/chart-element.js';
import type * as Effects from './features/effects.js';
import type { PropertyDeclarations, SVGTemplateResult } from 'lit';
import type * as Rotate from './features/rotate.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import type {
  WarPieChartLabelContent,
  WarPieChartLabels,
  WarPieChartSeries,
  WarPieChartSliceContext,
  WarPieChartType,
} from './pie-chart-types.js';
import { defineFeatures } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import {
  getLegendEntries,
  getLegendKey,
  getMarks,
  renderChart,
} from './pie-chart-marks.js';
import { getPieChartHost } from './pie-chart-host.js';
import { getTotal, getWarnings } from './pie-chart-data.js';

export type {
  WarPieChartType,
  WarPieChartLabels,
  WarPieChartLabelContent,
  WarPieChartSeries,
  WarPieChartSliceContext,
} from './pie-chart-types.js';

/**
 * Pie, donut, semi-circle, rose, sunburst and progress ring chart. Angles are
 * degrees clockwise from twelve o'clock.
 *
 * @element war-pie-chart
 * @fires {CustomEvent} war-item-click - A slice was activated (cancelable).
 * @fires {CustomEvent} war-item-hover - The pointer entered a slice.
 * @fires {CustomEvent} war-item-menu - Context menu of a slice was requested (cancelable).
 * @fires {CustomEvent} war-selection-change - The selection changed.
 * @fires {CustomEvent} war-legend-toggle - A slice is about to be shown or hidden (cancelable).
 * @fires {CustomEvent} war-drill - The drill path changed.
 * @fires {CustomEvent} war-rotate - The user rotated the chart.
 * @fires {CustomEvent} war-data-warning - Records were skipped or adjusted.
 * @fires {CustomEvent} war-data-error - Records could not be used.
 * @fires {CustomEvent} war-load - `source` delivered records.
 * @fires {CustomEvent} war-frame-change - The shown period changed.
 * @fires {CustomEvent} war-theme-change - The theme changed.
 * @slot center - Content placed in the hole of a donut.
 * @slot header - Content above the chart.
 * @slot footer - Content below the chart.
 * @slot loading - Replaces the loading state.
 * @slot error - Replaces the error state.
 * @slot empty - Replaces the empty state.
 * @csspart chart - The figure.
 * @csspart mark - One slice.
 * @csspart mark-selected - A selected slice.
 * @csspart slice-label - One slice label.
 * @csspart center - Centre text.
 * @csspart legend - The legend.
 * @csspart tooltip - The tooltip.
 * @csspart table - The data table.
 * @cssprop --war-chart-color-1 - First slice colour (up to 12).
 * @cssprop --war-chart-stroke - Slice outline colour.
 * @cssprop --war-chart-dim-opacity - Opacity of unrelated slices.
 */
export class WarPieChart extends WarChartElement {
  static override properties: PropertyDeclarations = {
    type: { type: String, reflect: true },
    series: { attribute: false },
    innerRadius: { type: Number, attribute: 'inner-radius' },
    startAngle: { type: Number, attribute: 'start-angle' },
    sweep: { type: Number },
    counterClockwise: { type: Boolean, attribute: 'counter-clockwise' },
    padAngle: { type: Number, attribute: 'pad-angle' },
    cornerRadius: { type: Number, attribute: 'corner-radius' },
    exploded: { attribute: false },
    explodeOffset: { type: Number, attribute: 'explode-offset' },
    labels: { type: String },
    labelContent: { type: String, attribute: 'label-content' },
    labelFormat: { attribute: false },
    minLabelPercent: { type: Number, attribute: 'min-label-percent' },
    highlightMax: { type: Boolean, attribute: 'highlight-max' },
    centerLabel: { type: String, attribute: 'center-label' },
    centerValue: { type: String, attribute: 'center-value' },
    total: { type: Number },
    percentPrecision: { type: Number, attribute: 'percent-precision' },
    exactPercent: { type: Boolean, attribute: 'exact-percent' },
    zeroPolicy: { type: String, attribute: 'zero-policy' },
    negativePolicy: { type: String, attribute: 'negative-policy' },
    groupBelow: { type: Number, attribute: 'group-below' },
    maxSlices: { type: Number, attribute: 'max-slices' },
    rotation: { type: Number },
    rotatable: { type: Boolean },
    tilt: { type: Number },
    sliceShadow: { type: Boolean, attribute: 'slice-shadow' },
    images: { attribute: false },
    sliceShape: { attribute: false },
  };

  /** Loaded when one of their properties leaves its default. */
  static override features = defineFeatures({
    layouts: {
      props: { type: 'pie', series: undefined },
      load: () => import('./features/layouts.js'),
    },
    labels: {
      props: { labels: 'none' },
      load: () => import('./features/labels.js'),
    },
    grouping: {
      props: { groupBelow: 0, maxSlices: 0 },
      load: () => import('./features/grouping.js'),
    },
    center: {
      props: { centerValue: '', centerLabel: '' },
      load: () => import('./features/center.js'),
    },
    rotate: {
      props: { rotatable: false },
      load: () => import('./features/rotate.js'),
    },
    effects: {
      props: { tilt: 0, sliceShadow: false },
      load: () => import('./features/effects.js'),
    },
  });

  declare type: WarPieChartType;
  /** Several rings, one per series, outermost last. */
  declare series: WarPieChartSeries[] | undefined;
  /** Hole size from 0 to 0.95 of the radius. */
  declare innerRadius: number | undefined;
  declare startAngle: number | undefined;
  declare sweep: number | undefined;
  declare counterClockwise: boolean;
  declare padAngle: number;
  declare cornerRadius: number;
  /** Keys of slices pulled out of the pie. */
  declare exploded: string[];
  declare explodeOffset: number;
  declare labels: WarPieChartLabels;
  declare labelContent: WarPieChartLabelContent;
  declare labelFormat: ((mark: WarChartMark) => string) | undefined;
  declare minLabelPercent: number;
  declare highlightMax: boolean;
  declare centerLabel: string;
  /** `total`, `active` (hovered slice or total) or any text. */
  declare centerValue: string;
  /** Fixed whole; the remainder stays empty. */
  declare total: number | undefined;
  declare percentPrecision: number;
  declare exactPercent: boolean;
  declare zeroPolicy: 'hide' | 'show';
  declare negativePolicy: 'error' | 'absolute' | 'skip';
  /** Slices under this percentage join one "Other" slice that can be drilled. */
  declare groupBelow: number;
  declare maxSlices: number;
  declare rotation: number;
  declare rotatable: boolean;
  /** Degrees of a decorative 3D tilt. */
  declare tilt: number;
  declare sliceShadow: boolean;
  /** Image URL by slice label, drawn inside the slice. */
  declare images: Record<string, string> | undefined;
  /** Returns the SVG path of a slice in place of the built-in arc. */
  declare sliceShape: ((slice: WarPieChartSliceContext) => string) | undefined;

  private warnings: string[] = [];
  private reported = '';

  constructor() {
    super();
    this.type = 'pie';
    this.counterClockwise = false;
    this.padAngle = 0;
    this.cornerRadius = 0;
    this.exploded = [];
    this.explodeOffset = 12;
    this.labels = 'none';
    this.labelContent = 'percent';
    this.minLabelPercent = 4;
    this.highlightMax = false;
    this.centerLabel = '';
    this.centerValue = '';
    this.percentPrecision = 1;
    this.exactPercent = false;
    this.zeroPolicy = 'hide';
    this.negativePolicy = 'error';
    this.groupBelow = 0;
    this.maxSlices = 0;
    this.rotation = 0;
    this.rotatable = false;
    this.tilt = 0;
    this.sliceShadow = false;
  }

  /** Problems found in the current records. */
  getWarnings(): string[] {
    return getWarnings(getPieChartHost(this));
  }

  protected override buildMarks(records: unknown[]): WarChartMark[] {
    return getMarks(getPieChartHost(this), records);
  }

  protected override legendKey(mark: WarChartMark): string {
    return getLegendKey(getPieChartHost(this), mark);
  }

  protected override legendEntries() {
    return getLegendEntries(getPieChartHost(this));
  }

  private get start(): number {
    return this.startAngle ?? (this.type === 'semi' ? -90 : 0);
  }

  private get span(): number {
    return Math.min(360, this.sweep ?? (this.type === 'semi' ? 180 : 360));
  }

  private get hole(): number {
    const own =
      this.innerRadius ??
      { donut: 0.6, semi: 0.6, rings: 0.3, sunburst: 0.2 }[
        this.type as 'donut'
      ] ??
      0;
    return Math.max(0, Math.min(0.95, own));
  }

  protected override draw(
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult[] {
    return renderChart(getPieChartHost(this), marks, box);
  }

  /** Total of the visible slices. */
  getTotal(): number {
    return getTotal(getPieChartHost(this));
  }

  private readonly down = (event: PointerEvent) =>
    this.feature<typeof Rotate>('rotate')?.down(this, event);

  private readonly move = (event: PointerEvent) =>
    this.feature<typeof Rotate>('rotate')?.move(this, event);

  private readonly up = (event: Event) =>
    this.feature<typeof Rotate>('rotate')?.up(this, event);

  private readonly keys = (event: KeyboardEvent) =>
    this.feature<typeof Rotate>('rotate')?.keys(this, event);

  override connectedCallback(): void {
    super.connectedCallback();
    const root = this.renderRoot as ShadowRoot;
    const listeners = [
      ['pointerdown', this.down],
      ['pointermove', this.move],
      ['click', this.up],
      ['keydown', this.keys],
    ] as const;
    for (const [name, run] of listeners)
      root.addEventListener(name, run as EventListener, true);
    this.disposables.add(() => {
      for (const [name, run] of listeners)
        root.removeEventListener(name, run as EventListener, true);
    });
  }

  protected override updated(): void {
    const node = this.renderRoot.querySelector<SVGSVGElement>('svg');
    if (!node) return;
    this.feature<typeof Effects>('effects')?.apply(this, node);
    this.feature<typeof Rotate>('rotate')?.apply(this, node);
  }
}

defineWarElement('pie-chart', WarPieChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-pie-chart': WarPieChart;
  }
}
