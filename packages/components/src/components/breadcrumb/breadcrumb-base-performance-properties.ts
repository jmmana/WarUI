import type { PropertyDeclarations } from 'lit';
import { type WarBreadcrumbItem, type WarBreadcrumbTemplateResult } from './breadcrumb-types.js';
import { BreadcrumbRuntimeBase } from './breadcrumb-base-runtime.js';

/** Declares the cache, preload, seed, error and metrics properties of the breadcrumb. */
export class BreadcrumbPerformancePropertiesBase extends BreadcrumbRuntimeBase {
  static override properties: PropertyDeclarations = {
    cacheTtl: { type: Number, attribute: 'cache-ttl' },
    prefetchLimit: { type: Number, attribute: 'prefetch-limit' },
    modules: { attribute: false },
    preload: { type: Array },
    reserveHeight: { type: String, attribute: 'reserve-height' },
    testMode: { type: Boolean, attribute: 'test-mode', reflect: true },
    seed: { type: Number },
    freezeTime: { type: Number, attribute: 'freeze-time' },
    fallbackItems: { type: Array },
    error: { attribute: false },
    emptyTemplate: { attribute: false },
    metrics: { type: Boolean },
    metricsMarks: { type: Boolean, attribute: 'metrics-marks' },
    menuScroll: { state: true },
  };

  declare cacheTtl: number;

  declare prefetchLimit: number;

  declare modules: Readonly<Record<string, () => Promise<unknown>>> | undefined;

  declare preload: readonly string[];

  declare reserveHeight: string;

  declare testMode: boolean;

  declare seed: number;

  declare freezeTime: number;

  declare fallbackItems: readonly WarBreadcrumbItem[];

  declare error: string | boolean | Error | undefined;

  declare emptyTemplate: (() => WarBreadcrumbTemplateResult) | undefined;

  declare metrics: boolean;

  declare metricsMarks: boolean;

  declare menuScroll: number;

  constructor() {
    super();
    this.cacheTtl = 0;
    this.prefetchLimit = 0;
    this.preload = [];
    this.reserveHeight = '';
    this.testMode = false;
    this.seed = 1;
    this.freezeTime = 0;
    this.fallbackItems = [];
    this.metrics = false;
    this.metricsMarks = false;
    this.menuScroll = 0;
  }
}
