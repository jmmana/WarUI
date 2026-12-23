import { ProgressBaseLifecycle } from './progress-base-lifecycle.js';
import './progress-api.js';
import './progress-metrics.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de valor, rango, formato, estado, segmentos y marcas de `WarProgressBar`. */
export class ProgressBaseValueProperties extends ProgressBaseLifecycle {
  static override properties: PropertyDeclarations = {
    value: { type: Number, reflect: true },
    min: { type: Number, reflect: true },
    max: { type: Number, reflect: true },
    indeterminate: { type: Boolean, reflect: true },
    status: { type: String, reflect: true },
    label: { type: String },
    errorMessage: { type: String, attribute: 'error-message' },
    name: { type: String, reflect: true },
    percentPrecision: { type: Number, attribute: 'percent-precision' },
    roundMode: { type: String, attribute: 'round-mode' },
    steps: { type: Array },
    currentStep: { type: Number, attribute: 'current-step' },
    autoReset: { type: Number, attribute: 'auto-reset' },
    throttle: { type: Number },
    monotonic: { type: Boolean },
    buffer: { type: Number },
    segments: { type: Array },
    zones: { type: Array },
    markers: { type: Array },
    target: { type: Number },
    limit: { type: Number },
    rangeStart: { type: Number, attribute: 'range-start' },
    rangeEnd: { type: Number, attribute: 'range-end' },
    previous: { type: Number },
    semantics: { type: String },
    legend: { type: Boolean },
    sortLegend: { type: Boolean, attribute: 'sort-legend' },
    showValue: { type: Boolean, attribute: 'show-value' },
    valueFormat: { type: String, attribute: 'value-format' },
    formatOptions: { type: Object, attribute: 'format-options' },
    formatter: { attribute: false },
    unit: { type: String },
    heading: { type: String },
    description: { type: String },
    caption: { type: String },
    statusText: { type: String, attribute: 'status-text' },
    showEta: { type: Boolean, attribute: 'show-eta' },
    showElapsed: { type: Boolean, attribute: 'show-elapsed' },
    showStateIcon: { type: Boolean, attribute: 'show-state-icon' },
    textPosition: { type: String, attribute: 'text-position', reflect: true },
  };

  declare value: number;

  declare min: number;

  declare max: number;

  /** Shows activity without a known value. */
  declare indeterminate: boolean;

  declare status: 'active' | 'success' | 'error' | 'paused' | 'cancelled';

  /** Accessible name of the progress bar. */
  declare label: string;

  /** Visible and announced failure text. */
  declare errorMessage: string;

  /** Form field name; the value is submitted with the form. */
  declare name: string;

  /** Decimal places of the percentage. */
  declare percentPrecision: number;

  /** Rounding that still never shows 100 early. */
  declare roundMode: 'floor' | 'round' | 'ceil';

  /** Discrete steps; each `value` is its relative width. */
  declare steps: {
    value: number;
    label?: string;
    color?: string;
    description?: string;
  }[];

  /** Number of finished steps. */
  declare currentStep: number | null;

  /** Milliseconds after completion before returning to `min`. */
  declare autoReset: number;

  /** Minimum milliseconds between visual updates. */
  declare throttle: number;

  /** Ignores values lower than the one already shown. */
  declare monotonic: boolean;

  /** Secondary value, for example buffered media. */
  declare buffer: number | null;

  /** Stacked parts or tasks. */
  declare segments: {
    value: number;
    label?: string;
    color?: string;
    description?: string;
  }[];

  /** Threshold bands; the one holding the value colours the fill. */
  declare zones: { from: number; color?: string; label?: string }[];

  /** Named milestones. */
  declare markers: { value: number; label?: string }[];

  declare target: number | null;

  declare limit: number | null;

  declare rangeStart: number | null;

  declare rangeEnd: number | null;

  /** Earlier value to compare against. */
  declare previous: number | null;

  /** `meter` for a gauge of a level rather than task progress. */
  declare semantics: 'progress' | 'meter';

  declare legend: boolean;

  /** Orders the legend by locale collation. */
  declare sortLegend: boolean;

  declare showValue: boolean;

  declare valueFormat: 'percent' | 'fraction' | 'value';

  /** `Intl.NumberFormat` options for values (currency, unit). */
  declare formatOptions: Intl.NumberFormatOptions | null;

  /** Full control over the value text. */
  declare formatter:
    ((value: number, max: number, locale: string) => string) | null;

  declare unit: string;

  declare heading: string;

  declare description: string;

  declare caption: string;

  declare statusText: string;

  declare showEta: boolean;

  declare showElapsed: boolean;

  declare showStateIcon: boolean;

  declare textPosition: 'outside' | 'inside';

  /** Sets the default values of the value properties. @exception default-path */
  constructor() {
    super();
    this.value = 0;
    this.min = 0;
    this.max = 100;
    this.indeterminate = false;
    this.status = 'active';
    this.label =
      this.errorMessage =
      this.name =
      this.unit =
      this.heading =
      this.description =
      this.caption =
      this.statusText =
        '';
    this.percentPrecision = 0;
    this.roundMode = 'floor';
    this.currentStep = this.buffer = this.target = this.limit = null;
    this.autoReset = this.throttle = 0;
    this.monotonic = this.legend = this.sortLegend = false;
    this.steps = [];
    this.segments = [];
    this.zones = [];
    this.markers = [];
    this.rangeStart = this.rangeEnd = this.previous = null;
    this.semantics = 'progress';
    this.showValue = this.showEta = this.showElapsed = false;
    this.valueFormat = 'percent';
    this.textPosition = 'outside';
  }
}
