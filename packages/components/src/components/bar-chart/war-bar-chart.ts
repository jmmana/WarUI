import {
  css,
  html,
  nothing,
  svg,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { processData } from './bar-chart-data.js';
import { barLayout, readPath, type BarShape } from './bar-chart-layout.js';
import type {
  WarBarChartAccessor,
  WarBarChartFilterRule,
  WarBarChartRow,
  WarBarChartSort,
  WarBarChartTopN,
} from './bar-chart-types.js';

const PALETTE = [
  'primary',
  'success',
  'warning',
  'danger',
  'info',
  'secondary',
];
let nextId = 0;

const json = {
  fromAttribute(value: string | null): unknown {
    try {
      const parsed: unknown = JSON.parse(value ?? '[]');
      return typeof parsed === 'object' && parsed ? parsed : [];
    } catch {
      return [];
    }
  },
};

/**
 * Bar and column chart drawn as SVG, with no chart library.
 * @tag war-bar-chart
 * @attr {string} data - JSON rows, `{category: value}` map or column arrays; the property also takes a `Map`.
 * @attr {string} series - JSON array of `{key, label, color, stack}`.
 * @attr {string} category-key - Field path of the category. Default `category`.
 * @attr {string} value-key - Field path of the value when `series` is empty. Default `value`.
 * @attr {string} orientation - `vertical` or `horizontal`.
 * @attr {number} width - Fixed width in pixels; unset follows the container.
 * @attr {number} height - Height in pixels. Default 300.
 * @attr {number} bar-ratio - Share of each category band taken by bars, 0 to 1. Default 0.8.
 * @attr {boolean} stacked - Stack the series.
 * @attr {number} tick-count - Hint for the number of value-axis ticks. Default 5.
 * @attr {string} number-format - `decimal`, `compact`, `percent` or `currency`.
 * @attr {string} currency - ISO currency code for the `currency` format. Default `USD`.
 * @attr {string} locale - Locale of the number formats.
 * @attr {boolean} grid - Show the major value-axis grid lines.
 * @attr {boolean} show-values - Print each value on its bar.
 * @attr {boolean} legend - Show the series legend.
 * @attr {string} tooltip-mode - `item`, `shared` or `none`.
 * @attr {string} color-key - Field path holding a CSS color for each bar.
 * @attr {boolean} no-animation - Disable every animation and transition.
 * @attr {string} label - Accessible name of the chart.
 * @attr {string} description - Accessible description of the chart.
 * @attr {string} series-field - Field naming the series in long-format data.
 * @attr {string} aggregate - Combine records of one category: `sum`, `mean`, `count`, `min`, `max`.
 * @attr {string} null-policy - `gap`, `zero` or `drop`.
 * @attr {string} normalize - `percentOfTotal` or `percentOfCategory`.
 * @attr {boolean} show-data-table - Show the processed data as a table under the chart.
 * @fires war-data-warning - Values that are not numbers; detail has `warnings`.
 * @csspart data-table - The visible data table.
 * @csspart svg - The drawing.
 * @csspart bar - One bar.
 * @csspart grid-line - One grid line.
 * @csspart tick - One axis tick label.
 * @csspart value-label - One value label.
 * @csspart legend - The legend list.
 * @csspart tooltip - The tooltip.
 * @cssprop --war-bar-chart-color-1 - Color of the first series; likewise up to 6.
 */
export class WarBarChart extends WarElement {
  static override properties = {
    data: { converter: json },
    series: { converter: json },
    categoryKey: { attribute: 'category-key' },
    valueKey: { attribute: 'value-key' },
    orientation: { reflect: true },
    width: { type: Number },
    height: { type: Number },
    barRatio: { type: Number, attribute: 'bar-ratio' },
    stacked: { type: Boolean },
    seriesField: { attribute: 'series-field' },
    valueFields: { attribute: false },
    categories: { attribute: false },
    categoryOrder: { attribute: 'category-order' },
    filter: { attribute: false },
    aggregate: {},
    nullPolicy: { attribute: 'null-policy' },
    invalidValueMode: { attribute: 'invalid-value-mode' },
    sort: { attribute: false },
    topN: { attribute: false },
    normalizeTo: { attribute: 'normalize' },
    showDataTable: { type: Boolean, attribute: 'show-data-table' },
    categoryFormatter: { attribute: false },
    valueTickFormatter: { attribute: false },
    tickCount: { type: Number, attribute: 'tick-count' },
    numberFormat: { attribute: 'number-format' },
    currency: {},
    locale: {},
    grid: { type: Boolean },
    showValues: { type: Boolean, attribute: 'show-values' },
    valueLabelFormatter: { attribute: false },
    legend: { type: Boolean },
    tooltipMode: { attribute: 'tooltip-mode' },
    tooltipFormatter: { attribute: false },
    tooltipLabelFormatter: { attribute: false },
    colorKey: { attribute: 'color-key' },
    barColor: { attribute: false },
    noAnimation: { type: Boolean, attribute: 'no-animation', reflect: true },
    label: {},
    description: {},
    measured: { state: true },
    active: { state: true },
    hovered: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: block;
        position: relative;
        min-width: 0;
        font-size: 0.75rem;
      }
      :host([hidden]) {
        display: none;
      }
      svg {
        display: block;
        overflow: visible;
        direction: ltr;
      }
      text {
        fill: var(--war-color-on-surface);
      }
      .grid-line {
        stroke: var(--war-color-border-subtle);
      }
      .axis {
        stroke: var(--war-color-border);
      }
      .bar {
        transform-box: view-box;
        transition: opacity 150ms;
        animation: war-bar-in 300ms ease-out;
      }
      .bar:focus-visible {
        outline: none;
        stroke: var(--war-color-focus-ring);
        stroke-width: 3;
      }
      .bar.dim {
        opacity: 0.55;
      }
      .inside {
        fill: var(--war-color-surface);
      }
      @keyframes war-bar-in {
        from {
          opacity: 0;
        }
      }
      :host([no-animation]) .bar {
        animation: none;
        transition: none;
      }
      @media (prefers-reduced-motion: reduce) {
        .bar {
          animation: none;
          transition: none;
        }
      }
      ul {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 0.25rem 1rem;
        margin: 0.5rem 0 0;
        padding: 0;
        list-style: none;
      }
      li {
        display: flex;
        align-items: center;
        gap: 0.375rem;
      }
      .swatch {
        inline-size: 0.75rem;
        block-size: 0.75rem;
        border-radius: 2px;
        forced-color-adjust: none;
      }
      .tooltip {
        position: absolute;
        z-index: 1;
        pointer-events: none;
        white-space: nowrap;
        padding: 0.375rem 0.5rem;
        border: 1px solid var(--war-color-border);
        border-radius: 0.375rem;
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        transform: translate(-50%, calc(-100% - 0.5rem));
      }
      .tooltip.below {
        transform: translate(-50%, 0.5rem);
      }
      .tooltip div {
        display: flex;
        align-items: center;
        gap: 0.375rem;
      }
      table {
        width: 100%;
        margin-top: 0.5rem;
        border-collapse: collapse;
        text-align: end;
      }
      th,
      td {
        padding: 0.25rem 0.5rem;
        border-bottom: 1px solid var(--war-color-border-subtle);
      }
      th:first-child {
        text-align: start;
      }
      .sr {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      @media (forced-colors: active) {
        .bar {
          stroke: CanvasText;
        }
      }
    `,
  ];

  /** Rows, a `{category: value}` map, a `Map` or an object of column arrays. */
  declare data: unknown;
  /** Series to draw; empty draws the single `valueKey` series. */
  declare series: {
    key: WarBarChartAccessor;
    label?: string;
    color?: string;
    stack?: string;
  }[];
  /** Field path or function that gives the category of a datum. */
  declare categoryKey: WarBarChartAccessor;
  /** Field path or function that gives the value when `series` is empty. */
  declare valueKey: WarBarChartAccessor;
  /** Field that names the series of each long-format record. */
  declare seriesField: string | undefined;
  /** Wide-format value columns, one series each. */
  declare valueFields: string[] | undefined;
  /** Category domain: order of the bands, including empty ones. */
  declare categories: string[] | undefined;
  /** Order of the categories. */
  declare categoryOrder:
    | 'data'
    | 'asc'
    | 'desc'
    | 'reverse'
    | ((a: string, b: string) => number)
    | undefined;
  /** Predicate or rules that every record must satisfy. */
  declare filter:
    ((datum: unknown) => boolean) | WarBarChartFilterRule[] | undefined;
  /** Combines the records that share a category. */
  declare aggregate: 'sum' | 'mean' | 'count' | 'min' | 'max' | undefined;
  /** What a missing value does. */
  declare nullPolicy: 'gap' | 'zero' | 'drop';
  /** What a value that is not a number does. */
  declare invalidValueMode: 'gap' | 'zero' | 'throw';
  /** Sorts the categories. */
  declare sort: WarBarChartSort | undefined;
  /** Keeps the largest categories and groups the rest. */
  declare topN: WarBarChartTopN | undefined;
  /** Shows shares instead of raw values. */
  declare normalizeTo: 'none' | 'percentOfTotal' | 'percentOfCategory';
  /** Show the processed data as a table. */
  declare showDataTable: boolean;
  /** Direction of the bars. */
  declare orientation: 'vertical' | 'horizontal';
  /** Fixed width in pixels. */
  declare width: number | undefined;
  /** Height in pixels. */
  declare height: number;
  /** Share of the category band taken by bars. */
  declare barRatio: number;
  /** Stack the series. */
  declare stacked: boolean;
  /** Formats category tick labels. */
  declare categoryFormatter:
    ((category: string, index: number) => string) | undefined;
  /** Formats value-axis tick labels. */
  declare valueTickFormatter: ((value: number) => string) | undefined;
  /** Hint for the number of value ticks. */
  declare tickCount: number;
  /** Number format preset. */
  declare numberFormat: 'decimal' | 'compact' | 'percent' | 'currency';
  /** ISO currency code. */
  declare currency: string;
  /** Locale of the number formats. */
  declare locale: string | undefined;
  /** Show grid lines. */
  declare grid: boolean;
  /** Show value labels. */
  declare showValues: boolean;
  /** Formats value labels. */
  declare valueLabelFormatter:
    | ((value: number, datum: unknown, seriesLabel: string) => string)
    | undefined;
  /** Show the legend. */
  declare legend: boolean;
  /** Tooltip behaviour. */
  declare tooltipMode: 'item' | 'shared' | 'none';
  /** Formats tooltip values. */
  declare tooltipFormatter:
    | ((value: number, seriesLabel: string, datum: unknown) => string)
    | undefined;
  /** Formats the tooltip heading. */
  declare tooltipLabelFormatter: ((category: string) => string) | undefined;
  /** Field path holding the color of each bar. */
  declare colorKey: string | undefined;
  /** Returns the color of one bar. */
  declare barColor:
    | ((
        datum: unknown,
        index: number,
        seriesLabel: string,
      ) => string | undefined)
    | undefined;
  /** Disable animation. */
  declare noAnimation: boolean;
  /** Accessible name. */
  declare label: string;
  /** Accessible description. */
  declare description: string;

  declare private measured: number;
  declare private active: string;
  declare private hovered: string | undefined;

  private readonly uid = `war-bar-chart-${++nextId}`;
  private shapes: BarShape[] = [];
  private rows: WarBarChartRow[] = [];
  private items: WarBarChart['series'] = [];
  private warnings: unknown[] = [];
  private warned = '';
  private observer: ResizeObserver | undefined;

  constructor() {
    super();
    this.data = [];
    this.series = [];
    this.categoryKey = 'category';
    this.nullPolicy = 'gap';
    this.invalidValueMode = 'gap';
    this.normalizeTo = 'none';
    this.showDataTable = false;
    this.valueKey = 'value';
    this.orientation = 'vertical';
    this.height = 300;
    this.barRatio = 0.8;
    this.stacked = false;
    this.tickCount = 5;
    this.numberFormat = 'decimal';
    this.currency = 'USD';
    this.grid = false;
    this.showValues = false;
    this.legend = false;
    this.tooltipMode = 'item';
    this.noAnimation = false;
    this.label = 'Bar chart';
    this.description = '';
    this.measured = 0;
    this.active = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver === 'undefined') return;
    this.observer = new ResizeObserver(([entry]) => {
      this.measured = Math.round(entry?.contentRect.width ?? 0);
    });
    this.observer.observe(this);
  }

  override disconnectedCallback(): void {
    this.observer?.disconnect();
    super.disconnectedCallback();
  }

  /** Rows after filtering, grouping, sorting and normalising. */
  getProcessedData(): WarBarChartRow[] {
    return this.process().rows;
  }

  private process() {
    return processData({
      data: this.data,
      categoryKey: this.categoryKey,
      valueKey: this.valueKey,
      series: this.series ?? [],
      seriesField: this.seriesField,
      valueFields: this.valueFields,
      categories: this.categories,
      categoryOrder: this.categoryOrder,
      filter: this.filter,
      aggregate: this.aggregate,
      nullPolicy: this.nullPolicy,
      invalidValueMode: this.invalidValueMode,
      sort: this.sort,
      topN: this.topN,
      normalize: this.normalizeTo,
    });
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('data') || changed.has('series')) this.hovered = undefined;
    const { rows, series, warnings } = this.process();
    this.rows = rows;
    this.items = series;
    this.warnings = warnings;
  }

  /** Moves the tooltip under the bar top when it does not fit above it. */
  protected override updated(): void {
    const warned = JSON.stringify(this.warnings);
    if (warned !== this.warned) {
      this.warned = warned;
      if (this.warnings.length)
        this.emit('data-warning', { warnings: this.warnings });
    }
    const tip = this.renderRoot.querySelector<HTMLElement>('.tooltip');
    tip?.classList.toggle(
      'below',
      parseFloat(tip.style.top) < tip.offsetHeight + 8,
    );
  }

  private format(value: number): string {
    const normalized = this.normalizeTo !== 'none';
    const options: Intl.NumberFormatOptions =
      this.numberFormat === 'compact' && !normalized
        ? { notation: 'compact' }
        : this.numberFormat === 'percent' || normalized
          ? { style: 'percent', maximumFractionDigits: 1 }
          : this.numberFormat === 'currency'
            ? { style: 'currency', currency: this.currency }
            : {};
    return new Intl.NumberFormat(this.locale || undefined, options).format(
      value,
    );
  }

  private get seriesList(): WarBarChart['series'] {
    return this.items;
  }

  private seriesLabel(index: number): string {
    const item = this.seriesList[index]!;
    return (
      item.label ??
      (typeof item.key === 'string' ? item.key : `Series ${index + 1}`)
    );
  }

  private seriesColor(index: number): string {
    return (
      this.seriesList[index]?.color ??
      `var(--war-bar-chart-color-${(index % 6) + 1}, var(--war-color-${PALETTE[index % 6]}))`
    );
  }

  private colorOf(shape: BarShape): string {
    const own =
      this.barColor?.(
        shape.datum,
        shape.category,
        this.seriesLabel(shape.series),
      ) ?? (this.colorKey ? readPath(shape.datum, this.colorKey) : undefined);
    return typeof own === 'string' && own
      ? own
      : this.seriesColor(shape.series);
  }

  private rawCategory(index: number): string {
    return this.rows[index]?.category ?? '';
  }

  private categoryText(index: number): string {
    const raw = this.rawCategory(index);
    return this.categoryFormatter?.(raw, index) ?? raw;
  }

  private tooltipValue(shape: BarShape): string {
    const name = this.seriesLabel(shape.series);
    return (
      this.tooltipFormatter?.(shape.value, name, shape.datum) ??
      this.format(shape.value)
    );
  }

  private heading(index: number): string {
    const raw = this.rawCategory(index);
    return this.tooltipLabelFormatter?.(raw) ?? this.categoryText(index);
  }

  /** Text summary read by screen readers. */
  private summary(): string {
    if (!this.shapes.length) return 'No data.';
    const byValue = [...this.shapes].sort((a, b) => a.value - b.value);
    const describe = (shape: BarShape) =>
      `${this.format(shape.value)} (${this.categoryText(shape.category)}, ${this.seriesLabel(shape.series)})`;
    const names = this.seriesList.map((_, i) => this.seriesLabel(i)).join(', ');
    return `${this.stacked ? 'Stacked' : 'Grouped'} ${this.orientation} bar chart. ${this.rows.length} categories. Series: ${names}. Highest ${describe(byValue.at(-1)!)}. Lowest ${describe(byValue[0]!)}.`;
  }

  private onKeydown(event: KeyboardEvent, shape: BarShape): void {
    if (event.key === 'Escape') {
      this.hovered = undefined;
      return;
    }
    const horizontal = this.orientation === 'horizontal';
    const keys = {
      [horizontal ? 'ArrowDown' : 'ArrowRight']: [1, 0],
      [horizontal ? 'ArrowUp' : 'ArrowLeft']: [-1, 0],
      [horizontal ? 'ArrowRight' : 'ArrowUp']: [0, 1],
      [horizontal ? 'ArrowLeft' : 'ArrowDown']: [0, -1],
    };
    const at = (category: number, series: number) =>
      this.shapes.find((s) => s.category === category && s.series === series);
    let next: BarShape | undefined;
    if (event.key === 'Home') next = this.shapes[0];
    else if (event.key === 'End') next = this.shapes.at(-1);
    else {
      const move = keys[event.key];
      if (!move) return;
      const [dc = 0, ds = 0] = move;
      let category = shape.category + dc;
      let series = shape.series + ds;
      // Skip over missing values.
      while (
        !next &&
        category >= 0 &&
        category < this.rows.length &&
        series >= 0 &&
        series < this.seriesList.length
      ) {
        next = at(category, series);
        category += dc;
        series += ds;
      }
    }
    event.preventDefault();
    if (!next) return;
    this.active = next.id;
    this.hovered = next.id;
    this.renderRoot
      .querySelector<SVGElement>(`[data-id="${next.id}"]`)
      ?.focus();
  }

  private renderTooltip() {
    const shape = this.shapes.find((s) => s.id === this.hovered);
    if (!shape || this.tooltipMode === 'none') return nothing;
    const rows =
      this.tooltipMode === 'shared'
        ? this.shapes.filter((s) => s.category === shape.category)
        : [shape];
    return html`<div
      class="tooltip"
      part="tooltip"
      role="tooltip"
      style=${styleMap({
        left: `${shape.x + shape.width / 2}px`,
        top: `${shape.y}px`,
      })}
    >
      <strong>${this.heading(shape.category)}</strong>
      ${rows.map(
        (row) =>
          html`<div>
            <span
              class="swatch"
              style=${styleMap({ background: this.colorOf(row) })}
            ></span>
            ${this.seriesLabel(row.series)}: ${this.tooltipValue(row)}
          </div>`,
      )}
    </div>`;
  }

  private renderTable() {
    return html`<table part="data-table">
      <caption>
        ${this.label}
      </caption>
      <thead>
        <tr>
          <th scope="col">Category</th>
          ${this.seriesList.map(
            (_, i) => html`<th scope="col">${this.seriesLabel(i)}</th>`,
          )}
        </tr>
      </thead>
      <tbody>
        ${this.rows.map(
          (row, i) =>
            html`<tr>
              <th scope="row">${this.categoryText(i)}</th>
              ${row.values.map(
                (v) => html`<td>${v === null ? '–' : this.format(v)}</td>`,
              )}
            </tr>`,
        )}
      </tbody>
    </table>`;
  }

  override render() {
    const width = this.width || this.measured || 600;
    const height = this.height || 300;
    const horizontal = this.orientation === 'horizontal';
    const tickText = (value: number) =>
      this.valueTickFormatter?.(value) ?? this.format(value);
    const layout = barLayout({
      data: this.rows,
      keys: this.seriesList.map(
        (_, i) => (row: unknown) => (row as WarBarChartRow).values[i],
      ),
      stacks: this.seriesList.map((s) =>
        this.stacked ? (s.stack ?? '') : undefined,
      ),
      horizontal,
      width,
      height,
      ratio: this.barRatio,
      tickCount: this.tickCount,
      labelLength: (ticks) =>
        Math.max(
          0,
          ...(horizontal
            ? this.rows.map((_, i) => this.categoryText(i).length)
            : ticks.map((t) => tickText(t).length)),
        ),
    });
    this.shapes = layout.shapes.map((shape) => ({
      ...shape,
      datum: this.rows[shape.category]!.datum,
    }));
    const { plot, ticks, scale, band } = layout;
    const current = this.shapes.some((s) => s.id === this.active)
      ? this.active
      : this.shapes[0]?.id;
    const hoveredShape = this.shapes.find((s) => s.id === this.hovered);

    return html`<svg
        part="svg"
        role="group"
        aria-labelledby="${this.uid}-title"
        aria-describedby="${this.uid}-desc"
        width=${width}
        height=${height}
        viewBox="0 0 ${width} ${height}"
        @pointerleave=${() => (this.hovered = undefined)}
      >
        <title id="${this.uid}-title">${this.label}</title>
        <desc id="${this.uid}-desc">${this.description} ${this.summary()}</desc>
        <g aria-hidden="true">
          ${ticks.map((tick) => {
            const at = scale(tick);
            return svg`${
              this.grid
                ? svg`<line class="grid-line" part="grid-line"
                    x1=${horizontal ? at : plot.x} x2=${horizontal ? at : plot.x + plot.width}
                    y1=${horizontal ? plot.y : at} y2=${horizontal ? plot.y + plot.height : at}></line>`
                : nothing
            }<text class="value-tick" part="tick"
              x=${horizontal ? at : plot.x - 6} y=${horizontal ? plot.y + plot.height + 16 : at}
              text-anchor=${horizontal ? 'middle' : 'end'}
              dominant-baseline=${horizontal ? 'auto' : 'middle'}>${tickText(tick)}</text>`;
          })}
          ${this.rows.map((_, i) => {
            const at = (horizontal ? plot.y : plot.x) + band * (i + 0.5);
            return svg`<text class="category-tick" part="tick"
              x=${horizontal ? plot.x - 6 : at} y=${horizontal ? at : plot.y + plot.height + 16}
              text-anchor=${horizontal ? 'end' : 'middle'}
              dominant-baseline=${horizontal ? 'middle' : 'auto'}>${this.categoryText(i)}</text>`;
          })}
          <line
            class="axis"
            x1=${horizontal ? scale(0) : plot.x}
            x2=${horizontal ? scale(0) : plot.x + plot.width}
            y1=${horizontal ? plot.y : scale(0)}
            y2=${horizontal ? plot.y + plot.height : scale(0)}
          ></line>
        </g>
        ${this.shapes.map(
          (shape) =>
            svg`<rect class="bar ${
              hoveredShape &&
              (this.tooltipMode === 'shared'
                ? hoveredShape.category !== shape.category
                : hoveredShape.id !== shape.id)
                ? 'dim'
                : ''
            }" part="bar" role="img" data-id=${shape.id}
              aria-label="${this.categoryText(shape.category)}, ${this.seriesLabel(shape.series)}: ${this.tooltipValue(shape)}"
              tabindex=${shape.id === current ? 0 : -1}
              x=${shape.x} y=${shape.y} width=${shape.width} height=${shape.height}
              style="fill:${this.colorOf(shape)}"
              @pointerenter=${() => (this.hovered = shape.id)}
              @focus=${() => {
                this.active = shape.id;
                this.hovered = shape.id;
              }}
              @blur=${() => (this.hovered = undefined)}
              @keydown=${(event: KeyboardEvent) => this.onKeydown(event, shape)}></rect>`,
        )}
        ${
          this.showValues
            ? svg`<g aria-hidden="true">${this.shapes.map((shape) => {
                const text =
                  this.valueLabelFormatter?.(
                    shape.value,
                    shape.datum,
                    this.seriesLabel(shape.series),
                  ) ?? this.format(shape.value);
                const inside = this.stacked;
                const negative = shape.value < 0;
                const x = horizontal
                  ? inside
                    ? shape.x + shape.width / 2
                    : negative
                      ? shape.x - 4
                      : shape.x + shape.width + 4
                  : shape.x + shape.width / 2;
                const y = horizontal
                  ? shape.y + shape.height / 2
                  : inside
                    ? shape.y + shape.height / 2
                    : negative
                      ? shape.y + shape.height + 12
                      : shape.y - 4;
                return svg`<text class="value-label ${inside ? 'inside' : ''}" part="value-label"
                  x=${x} y=${y}
                  text-anchor=${horizontal && !inside ? (negative ? 'end' : 'start') : 'middle'}
                  dominant-baseline=${horizontal || inside ? 'middle' : 'auto'}
                  pointer-events="none">${text}</text>`;
              })}</g>`
            : nothing
        }
      </svg>
      ${this.renderTooltip()}
      ${
        this.legend
          ? html`<ul part="legend" aria-label="Legend">
              ${this.seriesList.map(
                (_, i) =>
                  html`<li>
                    <span
                      class="swatch"
                      style=${styleMap({ background: this.seriesColor(i) })}
                    ></span
                    >${this.seriesLabel(i)}
                  </li>`,
              )}
            </ul>`
          : nothing
      }
      ${this.showDataTable ? this.renderTable() : nothing}
      <p class="sr">${this.summary()}</p>`;
  }
}

defineWarElement('bar-chart', WarBarChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-bar-chart': WarBarChart;
  }
}
