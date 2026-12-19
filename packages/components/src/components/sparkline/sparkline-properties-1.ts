import { type WarSparklineSeries } from './sparkline-types.js';
import { type WarSparklineType, type WarSparklineNullHandling, type WarSparklineDownsampleMethod } from './sparkline-core.js';
import { type PropertyDeclarations } from 'lit';
import { SparklineBaseBehavior3 } from './sparkline-base-behavior-3.js';

/** Reactive properties group 1 of the sparkline. */
export class SparklineProperties1 extends SparklineBaseBehavior3 {
  static override properties: PropertyDeclarations = {
    data: { attribute: 'data' },
    values: { attribute: 'values' },
    series: { type: Array },
    type: { type: String, reflect: true },
    xField: { type: String, attribute: 'x-field' },
    yField: { type: String, attribute: 'y-field' },
    labelField: { type: String, attribute: 'label-field' },
    xType: { type: String, attribute: 'x-type' },
    categories: { type: Array },
    nullHandling: { type: String, attribute: 'null-handling' },
    connectNulls: { type: Boolean, attribute: 'connect-nulls' },
    min: { type: Number },
    max: { type: Number },
    domain: { type: Array },
    domainPadding: { type: Number, attribute: 'domain-padding' },
    baseline: { type: Number },
    baselineValue: { type: Number, attribute: 'baseline-value' },
    windowSize: { type: Number, attribute: 'window-size' },
    window: { type: Array },
    streaming: { type: Boolean },
    paused: { type: Boolean, reflect: true },
    normalise: { type: Boolean },
    normaliseMode: { type: String, attribute: 'normalise-mode' },
    downsample: {
      converter: { fromAttribute: (v: string | null) => v !== 'false' },
    },
    downsampleMethod: { type: String, attribute: 'downsample-method' },
    maxPoints: { type: Number, attribute: 'max-points' },
    minPoints: { type: Number, attribute: 'min-points' },
    empty: { type: String },
    emptyTemplate: { attribute: false },
    error: { type: String },
    stroke: { type: String },
    strokeWidth: { type: Number, attribute: 'stroke-width' },
    strokeDasharray: { type: String, attribute: 'stroke-dasharray' },
    fill: { type: String },
  };

  declare data: unknown;

  declare values: unknown;

  declare series: WarSparklineSeries[] | undefined;

  declare type: WarSparklineType;

  declare xField: string;

  declare yField: string;

  declare labelField: string;

  declare xType: 'linear' | 'category' | 'time';

  declare categories: string[] | undefined;

  declare nullHandling: WarSparklineNullHandling;

  declare connectNulls: boolean;

  declare min: number | undefined;

  declare max: number | undefined;

  declare domain: [number, number] | undefined;

  declare domainPadding: number;

  declare baseline: number | undefined;

  declare baselineValue: number | undefined;

  declare windowSize: number;

  declare window: [number, number] | undefined;

  declare streaming: boolean;

  declare paused: boolean;

  declare normalise: boolean;

  declare normaliseMode: 'unit' | 'percent';

  declare downsample: boolean;

  declare downsampleMethod: WarSparklineDownsampleMethod;

  declare maxPoints: number;

  declare minPoints: number;

  declare empty: string;

  declare emptyTemplate: unknown;

  declare error: string;

  declare stroke: string;

  declare strokeWidth: number | undefined;

  declare strokeDasharray: string;

  declare fill: string;

  constructor() {
    super();
    this.data = [];
    this.type = 'line';
    this.xField = 'x';
    this.yField = 'y';
    this.labelField = 'label';
    this.xType = 'linear';
    this.nullHandling = 'gap';
    this.connectNulls = false;
    this.domainPadding = 0;
    this.windowSize = 0;
    this.streaming = false;
    this.paused = false;
    this.normalise = false;
    this.normaliseMode = 'unit';
    this.downsample = true;
    this.downsampleMethod = 'lttb';
    this.maxPoints = 500;
    this.minPoints = 1;
    this.empty = '';
    this.error = '';
    this.stroke = '';
    this.strokeDasharray = '';
    this.fill = '';
  }
}
