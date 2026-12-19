import { type WarSparklineSymbolSet, type WarSparklineSource } from './sparkline-types.js';
import { type PropertyDeclarations } from 'lit';
import { SparklineProperties4 } from './sparkline-properties-4.js';

/** Reactive properties group 5 of the sparkline. */
export class SparklineProperties5 extends SparklineProperties4 {
  static override properties: PropertyDeclarations = {
    labelWrap: { type: Boolean, attribute: 'label-wrap' },
    labelMaxLength: { type: Number, attribute: 'label-max-length' },
    trendSymbols: { type: Array },
    symbolSet: { type: String, attribute: 'symbol-set' },
    dataSource: { attribute: false },
    valueGetter: { attribute: false },
    lazy: { type: Boolean },
    rootMargin: { type: String, attribute: 'root-margin' },
    placeholder: { type: String },
    resizeDebounce: { type: Number, attribute: 'resize-debounce' },
    pauseHidden: { type: Boolean, attribute: 'pause-hidden' },
    worker: { type: Boolean },
    testMode: { type: Boolean, attribute: 'test-mode' },
    seed: { type: Number },
    freezeTime: { type: Number, attribute: 'freeze-time' },
    metricsMarks: { type: Boolean, attribute: 'metrics-marks' },
    tip: { state: true },
    announcement: { state: true },
    boxWidth: { state: true },
    boxHeight: { state: true },
    visible: { state: true },
  };

  declare labelWrap: boolean;

  declare labelMaxLength: number;

  declare trendSymbols: [string, string, string] | undefined;

  declare symbolSet: WarSparklineSymbolSet;

  declare dataSource: WarSparklineSource | undefined;

  declare valueGetter: ((item: unknown) => unknown) | undefined;

  declare lazy: boolean;

  declare rootMargin: string;

  declare placeholder: string;

  declare resizeDebounce: number;

  declare pauseHidden: boolean;

  declare worker: boolean;

  declare testMode: boolean;

  declare seed: number;

  declare freezeTime: number | undefined;

  declare metricsMarks: boolean;

  declare protected tip: { text: string; x: number; y: number } | null;

  declare protected announcement: string;

  declare protected boxWidth: number;

  declare protected boxHeight: number;

  declare protected visible: boolean;

  constructor() {
    super();
    this.labelWrap = false;
    this.labelMaxLength = 0;
    this.symbolSet = 'arrows';
    this.lazy = false;
    this.rootMargin = '100px';
    this.placeholder = '';
    this.resizeDebounce = 0;
    this.pauseHidden = false;
    this.worker = false;
    this.testMode = false;
    this.seed = 1;
    this.metricsMarks = false;
    this.tip = null;
    this.announcement = '';
    this.boxWidth = 120;
    this.boxHeight = 32;
    this.visible = true;
  }
}
