import type { PropertyDeclarations } from 'lit';
import { getEmptyContent, setEmptyContent } from './copy-host-events.js';
import { getCopyButtonHost } from './copy-button-host.js';
import { DEFAULT_RENDER_BUDGET_MS } from './copy-reliability.js';
import { CopyAppearancePropertiesBase } from './copy-button-base-appearance-properties.js';

/** Declares the render budget, sampling, windowing, lazy loading, empty, invalid and diagnostics properties of the copy button. */
export class CopyPerformancePropertiesBase extends CopyAppearancePropertiesBase {
  static override properties: PropertyDeclarations = {
    renderBudget: { type: Number, attribute: 'render-budget' },
    maxPoints: { type: Number, attribute: 'max-points' },
    sampling: { reflect: true },
    windowing: { type: Boolean, reflect: true },
    windowStart: { type: Number, attribute: 'window-start' },
    animateUpdates: { type: Boolean, attribute: 'animate-updates' },
    paused: { type: Boolean, reflect: true },
    lazyParts: { type: Boolean, attribute: 'lazy-parts', reflect: true },
    sharedObservers: { type: Boolean, attribute: 'shared-observers' },
    lazy: { type: Boolean, reflect: true },
    emptyMessage: { attribute: 'empty-content' },
    invalid: { type: Boolean, reflect: true },
    invalidContent: { attribute: 'invalid-content' },
    partial: { type: Boolean, reflect: true },
    resizeMode: { attribute: 'resize-mode', reflect: true },
    minSize: { type: Number, attribute: 'min-size' },
    testHooks: { type: Boolean, attribute: 'test-hooks' },
    fixedLocale: { attribute: 'fixed-locale', reflect: true },
    diagnosticsEnabled: {
      type: Boolean,
      attribute: 'diagnostics-enabled',
      reflect: true,
    },
  };

  /** Documented frame budget in milliseconds (default 16.67ms for 60fps). */
  declare renderBudget: number;

  /** Maximum points/lines/items kept when summarising large data (0 = unlimited). */
  declare maxPoints: number;

  /** Large dataset reduction method: `none | uniform | head-tail | window`. */
  declare sampling: 'none' | 'uniform' | 'head-tail' | 'window';

  /** Enable windowing over large datasets. */
  declare windowing: boolean;

  /** Starting offset for windowing over large datasets. */
  declare windowStart: number;

  /** Enable animations on incremental updates (respects reduced motion). */
  declare animateUpdates: boolean;

  /** Pause incremental updates and timers until `resume()` is called. */
  declare paused: boolean;

  /** Defer optional heavy parts until the button enters the viewport. */
  declare lazyParts: boolean;

  /** Share ResizeObserver and IntersectionObserver instances across buttons. */
  declare sharedObservers: boolean;

  /** Enable on-demand lazy loading for rare optional features. */
  declare lazy: boolean;

  /** Custom message shown when the copy source is empty. */
  declare emptyMessage: string;

  /** @private Backwards-compatible alias for `emptyMessage` (avoids Blazor `EmptyContent` slot collision). */
  get emptyContent(): string {
    return getEmptyContent(getCopyButtonHost(this));
  }

  set emptyContent(value: string) {
    setEmptyContent(getCopyButtonHost(this), value);
  }

  /** Marks the current input as invalid without throwing. */
  declare invalid: boolean;

  /** Custom message shown when the copy source is invalid. */
  declare invalidContent: string;

  /** Marks the current dataset as partial. */
  declare partial: boolean;

  /** Container responsiveness mode: `auto | compact | full | none`. */
  declare resizeMode: 'auto' | 'compact' | 'full' | 'none';

  /** Minimum inline size in pixels before switching to compact detail. */
  declare minSize: number;

  /** Expose `data-testid` attributes and event log (set false in production). */
  declare testHooks: boolean;

  /** Fixed BCP 47 locale for deterministic formatting across environments. */
  declare fixedLocale: string;

  /** Enable the local-only diagnostics panel (off by default in production). */
  declare diagnosticsEnabled: boolean;

  constructor() {
    super();
    this.renderBudget = DEFAULT_RENDER_BUDGET_MS;
    this.maxPoints = 0;
    this.sampling = 'none';
    this.windowing = false;
    this.windowStart = 0;
    this.animateUpdates = true;
    this.paused = false;
    this.lazyParts = false;
    this.sharedObservers = true;
    this.lazy = false;
    this.emptyMessage = '';
    this.invalid = false;
    this.invalidContent = '';
    this.partial = false;
    this.resizeMode = 'auto';
    this.minSize = 120;
    this.testHooks = true;
    this.fixedLocale = '';
    this.diagnosticsEnabled = false;
  }
}
