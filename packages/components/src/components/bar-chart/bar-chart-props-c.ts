// Reactive properties, their defaults and documentation.
import { WarElement } from '../../base/war-element.js';
import { type WarBarChartPrint } from './bar-chart-print.js';
import type { WarBarChartBarEvent, WarBarChartBreakpoint, WarBarChartColorRule, WarBarChartInteraction, WarBarChartDataLabels, WarBarChartKeyboard, WarBarChartValueAxis, WarBarChartLegend, WarBarChartTooltip } from './bar-chart-types.js';
import type { PropertyDeclarations } from 'lit';

/** Reactive properties of the bar chart, group C. */
export class BarChartPropsC extends WarElement {
  static override properties: PropertyDeclarations = {
    selectionMode: { attribute: 'selection-mode' },
    selectedKeys: { attribute: false },
    barLabelFormatter: { attribute: false },
    ariaLabelFormatter: { attribute: false },
    print: { attribute: false },
    keyboard: { attribute: false },
    accessibleTable: { type: Boolean, attribute: 'accessible-table' },
    styleMemoKey: { attribute: false },
    incrementalUpdate: { type: Boolean, attribute: 'incremental-update' },
    ariaEncodingSummary: { attribute: false },
    encodingDescription: { attribute: false },
    dataTableView: { attribute: false },
    forcedColors: { attribute: false },
    tableToggle: { type: Boolean, attribute: 'table-toggle' },
    tableSort: { state: true },
    breakpoints: { attribute: false },
    compactBelow: { type: Number, attribute: 'compact-below' },
    palette: {},
    colorRules: { attribute: false },
    valueAxis: { attribute: false },
    categoryFormatter: { attribute: false },
    valueTickFormatter: { attribute: false },
    tickCount: { type: Number, attribute: 'tick-count' },
    numberFormat: { attribute: 'number-format' },
    currency: {},
    locale: {},
    grid: { type: Boolean },
    showValues: { type: Boolean, attribute: 'show-values' },
    valueLabelFormatter: { attribute: false },
    dataLabels: { attribute: false },
    legend: {
      converter: {
        fromAttribute: (value: string | null) => value !== null,
      },
    },
    tooltipOptions: { attribute: false },
    hiddenSeries: { attribute: false },
    interaction: { attribute: false },
    linkGroup: { attribute: 'link-group' },
    highlightedKeys: { attribute: false },
    legendPage: { state: true },
    highlighted: { state: true },
    pinned: { state: true },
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

  /** How many bars a click can select. */
  declare selectionMode: 'none' | 'single' | 'multiple';
  /** Selected bars as `category|series` keys. */
  declare selectedKeys: string[];
  declare barLabelFormatter: ((bar: WarBarChartBarEvent) => string) | undefined;
  /** Fully overrides the accessible name of each bar. */
  declare ariaLabelFormatter:
    ((bar: WarBarChartBarEvent) => string) | undefined;
  /** Print pagination: pages, repeated axes and legends, captions. */
  declare print: WarBarChartPrint | undefined;
  /** Arrow key mapping of the bars. */
  declare keyboard: WarBarChartKeyboard | undefined;
  /** Keeps a visually hidden data table in the page for assistive technology. */
  declare accessibleTable: boolean;
  /** Accessible name of one bar. */
  /** Key of a datum's style: `encoding.style` only runs again for keys that changed. */
  declare styleMemoKey: ((datum: unknown) => unknown) | undefined;
  /** Restyles only the bars whose value or memo key changed since the last pass. */
  declare incrementalUpdate: boolean;
  /** Adds the encoding (classes, emphasis) to the chart description: `brief` or `verbose`. */
  declare ariaEncodingSummary: boolean | 'brief' | 'verbose' | undefined;
  /** Replaces the generated encoding summary. */
  declare encodingDescription: string | (() => string) | undefined;
  /** Data table with Class and Emphasis columns when an encoding is active. */
  declare dataTableView: boolean | undefined;
  /** How classes stay distinguishable in forced-colors mode; `simulate` forces it for demos. */
  declare forcedColors:
    | {
        strategy?: 'system' | 'patterns' | 'outline' | 'both';
        simulate?: boolean;
      }
    | undefined;
  /** Show a button that opens the data table. */
  declare tableToggle: boolean;
  protected declare tableSort: { column: number; sign: 1 | -1 } | undefined;
  /** Options applied below a container width. */
  declare breakpoints: WarBarChartBreakpoint[] | undefined;
  /** Use compact numbers below this width. */
  declare compactBelow: number | undefined;
  /** Named set of theme colors for the series. */
  declare palette: 'default' | 'status' | 'cool' | 'mono';
  /** Colors chosen by value; the first match wins. */
  declare colorRules: WarBarChartColorRule[] | undefined;
  /** Value axis options. */
  declare valueAxis: WarBarChartValueAxis | undefined;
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
  /** Position, format and style of the value labels; setting it shows them. */
  declare dataLabels: WarBarChartDataLabels | undefined;
  /** Show the legend. */
  declare legend: boolean | WarBarChartLegend;
  /** Trigger, content and crosshair of the tooltip. */
  declare tooltipOptions: WarBarChartTooltip | undefined;
  /** Labels of the hidden series. */
  declare hiddenSeries: string[];
  /** Selection, cursor, hit area and filtering behaviour. */
  declare interaction: WarBarChartInteraction | undefined;
  /** Charts with the same group share hover, selection and legend. */
  declare linkGroup: string | undefined;
  /** Bars lit from outside, as `category|series` keys or categories. */
  declare highlightedKeys: string[] | undefined;
  protected declare legendPage: number;
  protected declare highlighted: number | undefined;
  protected declare pinned: boolean;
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
  protected declare measured: number;
  protected declare active: string;
  protected declare hovered: string | undefined;

  constructor() {
    super();
    this.selectionMode = 'none';
    this.selectedKeys = [];
    this.tableToggle = false;
    this.palette = 'default';
    this.hiddenSeries = [];
    this.pinned = false;
    this.legendPage = 0;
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
}
