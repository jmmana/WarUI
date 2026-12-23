import { DEFAULT_SLIDER_RENDER_BUDGET_MS, SLIDER_REFERENCE_STATES } from './slider-reliability.js';
import { defaultTrueConverter } from './slider-model.js';
import { type PropertyDeclarations } from 'lit';
import { SliderSlottedStatePropertiesBase } from './slider-base-slotted-state-properties.js';

/** Declares the performance, data window, lazy-loading and diagnostics properties of the slider. */
export class SliderRuntimePropertiesBase extends SliderSlottedStatePropertiesBase {
  static override properties: PropertyDeclarations = {
    perf: { type: Boolean, reflect: true },
    renderBudget: { type: Number, attribute: 'render-budget' },
    maxPoints: { type: Number, attribute: 'max-points' },
    sampling: { reflect: true },
    windowing: { type: Boolean, reflect: true },
    animateChanges: {
      attribute: 'animate',
      converter: defaultTrueConverter,
      reflect: true,
    },
    paused: { type: Boolean, reflect: true },
    lazyParts: { type: Boolean, attribute: 'lazy-parts', reflect: true },
    sharedObservers: {
      attribute: 'shared-observers',
      converter: defaultTrueConverter,
      reflect: true,
    },
    lazy: { type: Boolean, reflect: true },
    lazyLoader: { attribute: false },
    errorState: { type: Boolean, attribute: 'error-state', reflect: true },
    resizeMode: { attribute: 'resize-mode', reflect: true },
    minSize: { type: Number, attribute: 'min-size' },
    testHooks: {
      attribute: 'test-hooks',
      converter: defaultTrueConverter,
      reflect: true,
    },
    clock: { attribute: false },
    fixedLocale: { attribute: 'fixed-locale', reflect: true },
    referenceStates: { attribute: false },
    diagnosticsPanel: {
      type: Boolean,
      attribute: 'diagnostics-panel',
      reflect: true,
    },
  };

  declare perf: boolean;

  declare renderBudget: number;

  declare maxPoints: number;

  declare sampling: 'auto' | 'uniform' | 'aggregate' | 'min-max' | 'none';

  declare windowing: boolean;

  declare animateChanges: boolean;

  declare paused: boolean;

  declare lazyParts: boolean;

  declare sharedObservers: boolean;

  declare lazy: boolean;

  declare lazyLoader:
    | ((feature: 'zoom' | 'export' | 'editor' | 'diagnostics') => Promise<unknown>)
    | null;

  declare errorState: boolean;

  declare resizeMode: 'auto' | 'compact' | 'minimal' | 'full';

  declare minSize: number;

  declare testHooks: boolean;

  declare clock: {
    now(): number;
    setTimeout?(callback: () => void, ms: number): unknown;
    clearTimeout?(id: unknown): void;
    setInterval?(callback: () => void, ms: number): unknown;
    clearInterval?(id: unknown): void;
  } | null;

  declare fixedLocale: string;

  declare referenceStates: readonly {
    readonly id: string;
    readonly label: string;
    readonly attrs: Readonly<Record<string, string | boolean | number>>;
    readonly theme?: 'light' | 'dark' | 'high-contrast';
  }[];

  declare diagnosticsPanel: boolean;

  constructor() {
    super();
    this.perf = false;
    this.renderBudget = DEFAULT_SLIDER_RENDER_BUDGET_MS;
    this.maxPoints = 200;
    this.sampling = 'auto';
    this.windowing = false;
    this.animateChanges = true;
    this.paused = false;
    this.lazyParts = false;
    this.sharedObservers = true;
    this.lazy = false;
    this.lazyLoader = null;
    this.errorState = false;
    this.resizeMode = 'auto';
    this.minSize = 160;
    this.testHooks = true;
    this.clock = null;
    this.fixedLocale = '';
    this.referenceStates = SLIDER_REFERENCE_STATES;
    this.diagnosticsPanel = false;
  }
}
