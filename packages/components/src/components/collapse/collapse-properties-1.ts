import { type WarCollapseTheme, type WarCollapseDensity, type WarCollapsePalette } from './collapse-types.js';
import { type WarTone, type WarAppearance, type WarSize, type WarShape } from '../../base/variants.js';
import { type PropertyDeclarations } from 'lit';
import { CollapseBaseBehavior3 } from './collapse-base-behavior-3.js';

/** Reactive properties group 1 of the collapse. */
export class CollapseProperties1 extends CollapseBaseBehavior3 {
  static override properties: PropertyDeclarations = {
    open: { type: Boolean, reflect: true },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    controlled: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
    duration: { type: Number },
    easing: { type: String },
    animation: { type: String },
    lazy: { type: Boolean },
    keepMounted: {
      attribute: 'keep-mounted',
      converter: (value: string | null) => value !== 'false',
    },
    loading: { type: Boolean, reflect: true },
    theme: { type: String, reflect: true },
    brand: { type: String },
    density: { type: String, reflect: true },
    tone: { type: String, reflect: true },
    appearance: { type: String, reflect: true },
    size: { type: String, reflect: true },
    shape: { type: String, reflect: true },
    palette: { type: String, reflect: true },
    colorScale: { type: Number, attribute: 'color-scale', reflect: true },
    renderBudget: { type: Number, attribute: 'render-budget' },
    testHooks: { type: Boolean, attribute: 'test-hooks', reflect: true },
    fixedLocale: { type: String, attribute: 'fixed-locale' },
    resizeMode: { type: String, attribute: 'resize-mode' },
    minSize: { type: Number, attribute: 'min-size' },
    invalid: { type: Boolean, reflect: true },
    emptyText: { type: String, attribute: 'empty-text' },
    lazyParts: { type: Boolean, attribute: 'lazy-parts' },
    diagnose: { type: Boolean },
  };

  /** Expanded state. Set it explicitly for host-owned state. */
  declare open: boolean | undefined;

  /** Starting state when open has no explicit value. */
  declare defaultOpen: boolean;

  /** Emit requests without mutating open until the host commits the change. */
  declare controlled: boolean;

  /** Disable activation by user or method. */
  declare disabled: boolean;

  /** Motion duration in milliseconds. */
  declare duration: number;

  /** A CSS timing function supported by the browser. */
  declare easing: string;

  /** Motion preset. */
  declare animation: 'height' | 'fade' | 'slide' | 'scale' | 'none';

  /** Wait until the first opening before composing content. */
  declare lazy: boolean;

  /** Keep content composed after closing. Defaults to true. */
  declare keepMounted: boolean;

  /** Present the loading placeholder while open. */
  declare loading: boolean;

  /** Local theme. Omit to inherit the page palette. */
  declare theme: WarCollapseTheme | undefined;

  /** Brand color (hex). Generates a contrast-checked theme applied to this element without inline styles. */
  declare brand: string | undefined;

  /** Local spacing density. Omit to inherit page density tokens. */
  declare density: WarCollapseDensity | undefined;

  /** Semantic color role. Omit both tone and appearance for the neutral surface. */
  declare tone: WarTone | undefined;

  /** Fill treatment. Defaults to filled when a tone is set. */
  declare appearance: WarAppearance | undefined;

  /** Text size in the shared t-shirt scale. */
  declare size: WarSize;

  /** Trigger corner treatment. Circle uses a full radius while retaining the full-width trigger. */
  declare shape: WarShape;

  /** Accent palette for the trigger and content edge. */
  declare palette: WarCollapsePalette;

  /** Accent index in the range 1–3. */
  declare colorScale: number;

  /** Frame budget in milliseconds for one update; see `perf`. */
  declare renderBudget: number;

  /** Adds stable `data-testid` hooks and records an event log. Off by default, so production builds carry no hooks. */
  declare testHooks: boolean;

  /** Pins the language and formats so output is identical in every environment. */
  declare fixedLocale: string;

  /** `observe` adapts to the container size; `off` never observes. */
  declare resizeMode: 'observe' | 'off';

  /** Container width in pixels below which the panel switches to its compact layout. 0 disables it. */
  declare minSize: number;

  /** Shows the invalid-data state in the panel. */
  declare invalid: boolean;

  /** Text shown when the panel has no content. */
  declare emptyText: string;

  /** Creates the heavy parts only once the element is visible. */
  declare lazyParts: boolean;

  /** Collects local timings and warnings for `diagnostics()`. Nothing leaves the page. */
  declare diagnose: boolean;

  constructor() {
    super();
    this.defaultOpen = false;
    this.controlled = false;
    this.disabled = false;
    this.duration = 200;
    this.easing = 'ease';
    this.animation = 'height';
    this.lazy = false;
    this.keepMounted = true;
    this.loading = false;
    this.size = 'md';
    this.shape = 'rounded';
    this.palette = 'none';
    this.colorScale = 1;
    this.renderBudget = 16;
    this.testHooks = false;
    this.fixedLocale = '';
    this.resizeMode = 'observe';
    this.minSize = 0;
    this.invalid = false;
    this.emptyText = '';
    this.lazyParts = false;
    this.diagnose = false;
  }
}
