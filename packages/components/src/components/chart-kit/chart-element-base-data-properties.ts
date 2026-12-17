import { ChartElementBaseBehavior } from './chart-element-base-behavior.js';
import { type PropertyDeclarations } from 'lit';
import type { WarChartFrame, WarChartLegendPosition, WarChartMark, WarChartSelectionMode, WarChartSort, WarChartTable, WarChartThreshold } from './chart-types.js';
import { field } from './chart-fields.js';
import { records, text } from './chart-element-data.js';
import { key } from './chart-element-interaction.js';

/** Propiedades reactivas de datos, campos, títulos y formato de `WarChartElement`. */
export abstract class ChartElementBaseDataProperties extends ChartElementBaseBehavior {
  static override properties: PropertyDeclarations = {
    data: { attribute: 'data', type: Object },
    labelField: { type: String, attribute: 'label-field' },
    valueField: { type: String, attribute: 'value-field' },
    colorField: { type: String, attribute: 'color-field' },
    childrenField: { type: String, attribute: 'children-field' },
    colors: { attribute: false },
    thresholds: { attribute: false },
    sort: { type: String },
    aggregate: { type: String },
    heading: { type: String },
    subheading: { type: String },
    caption: { type: String },
    label: { type: String },
    description: { type: String },
    width: { type: Number },
    height: { type: Number },
    legend: { type: String },
    legendValues: { type: Boolean, attribute: 'legend-values' },
    legendFormat: { attribute: false },
    noLegendToggle: { type: Boolean, attribute: 'no-legend-toggle' },
    hiddenKeys: { attribute: false },
    highlightKeys: { attribute: false },
    noTooltip: { type: Boolean, attribute: 'no-tooltip' },
    pinTooltip: { type: Boolean, attribute: 'pin-tooltip' },
    tooltipFormat: { attribute: false },
    selectionMode: { type: String, attribute: 'selection-mode' },
    selected: { attribute: false },
    table: { type: String },
    loading: { type: Boolean, reflect: true },
    error: { type: String },
    emptyText: { type: String, attribute: 'empty-text' },
    source: { attribute: false },
    frames: { attribute: false },
  };

  /** Records, numbers or `[label, value]` pairs. */
  declare data: unknown[];

  declare labelField: string;

  declare valueField: string;

  declare colorField: string;

  declare childrenField: string;

  /** Colour by label or key, or a list used in order. */
  declare colors: Record<string, string> | string[] | undefined;

  declare thresholds: WarChartThreshold[] | undefined;

  declare sort: WarChartSort;

  /** Groups raw rows that share a label. */
  declare aggregate: 'none' | 'sum' | 'count' | 'average';

  declare heading: string;

  declare subheading: string;

  declare caption: string;

  /** Accessible name; the heading when empty. */
  declare label: string;

  declare description: string;

  declare width: number | undefined;

  declare height: number;

  declare legend: WarChartLegendPosition;

  declare legendValues: boolean;

  declare legendFormat: ((label: string, index: number) => string) | undefined;

  declare noLegendToggle: boolean;

  declare hiddenKeys: string[];

  declare highlightKeys: string[];

  declare noTooltip: boolean;

  declare pinTooltip: boolean;

  declare tooltipFormat: ((mark: WarChartMark) => string) | undefined;

  declare selectionMode: WarChartSelectionMode;

  declare selected: string[];

  declare table: WarChartTable;

  declare loading: boolean;

  declare error: string;

  declare emptyText: string;

  /** Loads the records; rejects to show the error state with a retry button. */
  declare source: ((signal: AbortSignal) => Promise<unknown[]>) | undefined;

  declare frames: WarChartFrame[] | undefined;

  constructor() {
    super();
    this.data = [];
    this.labelField = 'label';
    this.valueField = 'value';
    this.colorField = 'color';
    this.childrenField = 'children';
    this.sort = 'none';
    this.aggregate = 'none';
    this.heading = '';
    this.subheading = '';
    this.caption = '';
    this.label = '';
    this.description = '';
    this.height = 260;
    this.legend = 'bottom';
    this.legendValues = false;
    this.noLegendToggle = false;
    this.hiddenKeys = [];
    this.highlightKeys = [];
    this.noTooltip = false;
    this.pinTooltip = false;
    this.selectionMode = 'none';
    this.selected = [];
    this.table = 'hidden';
    this.loading = false;
    this.error = '';
    this.emptyText = '';
  }
}
