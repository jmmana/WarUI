import { html, nothing, type CSSResultGroup } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { rowTotal } from './bar-chart-data.js';
import { barChartStyles } from './bar-chart-styles.js';
import { registerScale, symlogScale } from './bar-chart-scales.js';
import { defineFeatures } from '../../base/features.js';
import { resolveFrame, resolveValueAxis, resolveView } from './bar-chart-view-frame.js';
import { renderChart } from './bar-chart-render-plot.js';
import { formatCategory } from './bar-chart-series-text.js';
import type { BarChartView } from './bar-chart-view-types.js';
import type { BarChartHost } from './bar-chart-host.js';
import type { PropertyDeclarations } from 'lit';
import { BarChartLifecycle } from './bar-chart-lifecycle.js';
import { BarChartPropsA } from './bar-chart-props-a.js';
import { BarChartPropsB } from './bar-chart-props-b.js';
import { BarChartPropsC } from './bar-chart-props-c.js';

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
 * @fires war-series-visibility - A series was hidden or shown; detail has `series` and `visible`.
 * @fires war-bar-click - A bar was clicked; detail is a `WarBarChartBarEvent`.
 * @fires war-bar-dblclick - A bar was double-clicked.
 * @fires war-bar-contextmenu - Context menu on a bar; cancel to block the native menu.
 * @fires war-bar-hover-start - The pointer or focus entered a bar.
 * @fires war-bar-hover-end - It left the bar.
 * @fires war-selection-change - Detail has `keys`.
 * @fires war-category-click - A category label was activated; needs `categoryAxis.interactive`.
 * @fires war-category-hover - The pointer entered a category label.
 * @fires war-category-focus - A category label took focus.
 * @fires war-label-layout - The overlap chain changed; detail has `strategy` and `hidden`.
 * @fires war-group-toggle - A parent level was folded or opened.
 * @fires war-label-click - An interactive value label was clicked.
 * @fires war-label-hover - The pointer entered an interactive value label.
 * @fires war-tooltip-show - The tooltip opened or moved to another bar.
 * @fires war-tooltip-hide - The tooltip closed.
 * @fires war-highlight-change - Detail has `keys` and `source`.
 * @fires war-legend-click - A legend entry was activated; cancel to keep visibility.
 * @fires war-cross-filter - Detail has `field` and `values`, or is null when cleared.
 * @fires war-state-change - With `stateOptions`; detail is a `WarBarChartStateChange`.
 * @fires war-toolbar-action - A toolbar, menu or shortcut action ran.
 * @fires war-before-toolbar-action - Cancel, or `waitUntil` a promise, to gate it.
 * @slot toolbar-start - Controls before the built-in tools.
 * @slot toolbar-end - Controls after the built-in tools.
 * @csspart toolbar - The built-in toolbar.
 * @csspart tool - One toolbar button.
 * @csspart context-menu - The context menu.
 * @fires war-theme-change - With `appearance.theme`; detail has `theme`.
 * @fires war-breakpoint-change - With `responsive`; detail has `breakpoint`.
 * @fires war-layout-change - With `responsive`; detail is a `WarBarChartLayoutState`.
 * @csspart bar-selected - A selected bar.
 * @csspart bar-hovered - The bar under the pointer or focus.
 * The `war-render-complete` event fires after each render (exposed to wrappers through the `onRenderComplete` callback property).
 * @fires war-plugin-error - A plugin threw; detail has `id` and `error`.
 * @fires war-resize - The measured width changed; detail has `width`.
 * @cssprop --war-barchart-bar-fill - Fill of the first series.
 * @cssprop --war-barchart-bar-fill-negative - Fill of negative bars.
 * @cssprop --war-barchart-background - Background of the chart.
 * @fires war-limit-exceeded - Input was cut by `limits`; detail has `limits`.
 * @fires war-options-ignored - Unsafe or unknown option keys; detail has `keys`.
 * @fires war-data-warning - Values that are not numbers; detail has `warnings`.
 * @attr {string} layout - `grouped`, `stacked`, `percent` or `overlapped`.
 * @attr {number} corner-radius - Radius of the bar corners.
 * @attr {number} baseline - Value the bars grow from. Default 0.
 * @fires war-animation-start - The first bar started to move.
 * @fires war-animation-end - Every bar settled.
 * @fires war-animation-degrade - Detail has `tier` and `count`.
 * @fires war-export - Cancel to stop an export; detail has `format`.
 * @fires war-export-end - The export finished.
 * @fires war-export-error - Detail has `format` and `error`.
 * @fires war-aggregation-change - Detail has `aggregated`, `bucketSize`, `method` and `rows`.
 * @fires war-threshold-change - Detail has `id` and `value`, while a threshold moves.
 * @fires war-threshold-change-end - Detail has `id` and `value`, once per gesture.
 * @fires war-focused-index-change - Detail has `index`, `series`, `category`, `key` and `previous`.
 * @fires war-export-progress - Detail has `exportId`, `loaded`, `total` and `phase`.
 * @fires war-export-cancel - Detail has `exportId`.
 * @fires war-viewport-change - Detail has `previous` and `viewport`.
 * @fires war-before-drill-down - Cancel to stay on the level.
 * @fires war-drill-down - Detail has `datum`, `category` and `depth`.
 * @fires war-drill-up - Detail has `previousDepth` and `depth`.
 * @fires war-drill-error - Loading children failed.
 * @fires war-drill-through - A leaf was clicked while drill-down is on.
 * @csspart stack-total - Total of one stack.
 * @csspart axis-title - Title of an axis.
 * @cssprop --war-barchart-axis-label-color - Tick label color.
 * @cssprop --war-barchart-axis-line-color - Axis line color.
 * @cssprop --war-barchart-axis-title-color - Axis title color.
 * @cssprop --war-barchart-axis-label-size - Tick label font size.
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
export class WarBarChart extends BarChartLifecycle {
  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    table: {
      props: { showDataTable: false, accessibleTable: undefined },
      load: () => import('./features/table.js'),
    },
  });

  static override properties: PropertyDeclarations = {
    ...BarChartPropsC.properties,
    ...BarChartPropsB.properties,
    ...BarChartPropsA.properties,
  };

  static override styles: CSSResultGroup = [WarElement.styles, barChartStyles];

  /** Values of a new chart. */
  static get defaults(): Record<string, unknown> {
    return new WarBarChart().getOptions();
  }

  /** Problems with the given options, without applying them. */
  static validate(
    options: Record<string, unknown>,
  ): { option: string; problem: string }[] {
    const defaults = WarBarChart.defaults;
    return Object.entries(options).flatMap(([option, value]) => {
      if (!Object.hasOwn(WarBarChart.properties, option))
        return [{ option, problem: 'unknown option' }];
      const expected = typeof defaults[option];
      return option === 'data' ||
        defaults[option] === undefined ||
        typeof value === expected
        ? []
        : [{ option, problem: `expected ${expected}, got ${typeof value}` }];
    });
  }

  override render() {
    const chart = this as unknown as BarChartHost;
    if (this.sparkline) {
      if (!this.spark) return nothing;
      return this.spark(
        this.rows.map((row) => row.values[0] ?? null),
        this.sparkline === true ? {} : this.sparkline,
        this.width || 100,
        this.height === 300 ? 24 : this.height,
        this.label,
      );
    }
    const frame = resolveFrame(chart);
    const valueAxis = resolveValueAxis(chart);
    const { width, height } = frame;
    if (this.adapt?.plan(width, height).fallback)
      return html`${this.adapt.fallback(
        this.rows.map((row, i) => ({
          category: formatCategory(chart, i),
          total: rowTotal(row),
        })),
        this.label,
      )}`;
    const view = { ...frame, valueAxis } as BarChartView;
    resolveView(chart, view);
    return renderChart(chart, view);
  }
}

defineWarElement('bar-chart', WarBarChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-bar-chart': WarBarChart;
  }
}

registerScale('symlog', symlogScale);
