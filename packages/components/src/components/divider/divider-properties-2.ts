import { type PropertyDeclarations } from 'lit';
import { DividerProperties1 } from './divider-properties-1.js';

/** Reactive properties group 2 of the divider. */
export class DividerProperties2 extends DividerProperties1 {
  static override properties: PropertyDeclarations = {
    size: { reflect: true },
    labelBackground: {
      type: Boolean,
      attribute: 'label-background',
      reflect: true,
    },
    labelOrientation: { attribute: 'label-orientation', reflect: true },
    heading: { reflect: true },
    action: { reflect: true },
    count: { reflect: true },
    date: { reflect: true },
    collapsible: { type: Boolean, reflect: true },
    expanded: { type: Boolean, reflect: true },
    maxLines: { attribute: 'max-lines', reflect: true },
    announceLevel: { attribute: 'announce-level', reflect: true },
    textAlternative: { attribute: 'text-alternative', reflect: true },
    motion: { reflect: true },
    showOnFocus: { type: Boolean, attribute: 'show-on-focus', reflect: true },
    touchTargets: { type: Boolean, attribute: 'touch-targets', reflect: true },
    changeSummary: { state: true },
    tooltipOpen: { state: true },
    hasSlotted: { state: true },
    tooltip: { state: true },
    drawn: { state: true },
    renderBudget: { type: Number, attribute: 'render-budget' },
    testHooks: { type: Boolean, attribute: 'test-hooks', reflect: true },
    fixedLocale: { attribute: 'fixed-locale' },
    resizeMode: { attribute: 'resize-mode' },
    minSize: { type: Number, attribute: 'min-size' },
    invalid: { type: Boolean, reflect: true },
    emptyContent: { attribute: 'empty-content' },
    lazyParts: { type: Boolean, attribute: 'lazy-parts' },
    lazy: { type: Boolean },
    diagnose: { type: Boolean },
    maxPoints: { type: Number, attribute: 'max-points' },
  };

  declare size: string | undefined;

  declare labelBackground: boolean;

  declare labelOrientation: string;

  declare heading: string | undefined;

  declare action: string | undefined;

  declare count: string | undefined;

  declare date: string | undefined;

  declare collapsible: boolean;

  declare expanded: boolean;

  declare maxLines: string | undefined;

  declare hasSlotted: boolean;

  declare tooltip: string;

  declare drawn: boolean;

  declare announceLevel: string;

  declare textAlternative: string;

  declare motion: string;

  declare showOnFocus: boolean;

  declare touchTargets: boolean;

  /** Summary produced by the last `describeChanges()` call. */
  declare changeSummary: string;

  declare tooltipOpen: boolean;

  /** Frame budget in milliseconds for one update; see `perf`. */
  declare renderBudget: number;

  /** Adds stable `data-testid` hooks and records an event log. Off by default so production carries no hooks. */
  declare testHooks: boolean;

  /** Pins the language so output is identical in every environment. */
  declare fixedLocale: string;

  /** `observe` adapts to the container size; `off` never observes. */
  declare resizeMode: string;

  /** Container width in pixels below which the divider switches to its compact layout. 0 disables it. */
  declare minSize: number;

  /** Shows the invalid-data state. */
  declare invalid: boolean;

  /** Text shown when `items` is an empty list. */
  declare emptyContent: string;

  /** Creates the item list only once the element is visible. */
  declare lazyParts: boolean;

  /** Loads rarely used features on first use (true) or on connection (false). */
  declare lazy: boolean;

  /** Collects local timings and warnings for `diagnostics()`. Nothing leaves the page. */
  declare diagnose: boolean;

  /** Largest number of items drawn; 0 means no limit. */
  declare maxPoints: number;

  constructor() {
    super();
    this.renderBudget = 16;
    this.testHooks = false;
    this.fixedLocale = '';
    this.resizeMode = 'observe';
    this.minSize = 0;
    this.invalid = false;
    this.emptyContent = '';
    this.lazyParts = false;
    this.lazy = true;
    this.diagnose = false;
    this.maxPoints = 0;
    this.labelBackground = false;
    this.labelOrientation = 'upright';
    this.collapsible = false;
    this.expanded = true;
    this.hasSlotted = false;
    this.tooltip = '';
    this.drawn = false;
    this.announceLevel = 'minimal';
    this.textAlternative = 'none';
    this.motion = 'auto';
    this.showOnFocus = true;
    this.touchTargets = false;
    this.changeSummary = '';
    this.tooltipOpen = false;
  }
}
