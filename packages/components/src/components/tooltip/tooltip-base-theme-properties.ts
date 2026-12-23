import type { PropertyDeclarations } from 'lit';
import { parseDefaultTrue } from './tooltip-placement-reference.js';
import { TooltipDiagnosticsPropertiesBase } from './tooltip-base-diagnostics-properties.js';

/**
 * Declares the theme, locale and fixed locale properties of the tooltip.
 * @attr {string} theme - `auto` (default), `light`, `dark` or `high-contrast`. `auto` follows the nearest `data-war-theme`, `data-theme` or `.dark` region, then the system. Sets `data-war-theme` on the host so colours switch in pure CSS.
 * @attr {boolean} unstyled - Drops the default skin (fill, border, radius, shadow); behaviour stays. Explicit `--war-tooltip-*` tokens still apply.
 * @attr {string} palette - `blues`, `orange-blue`, `okabe-ito` or `brand`; sets the accent of the border and the trigger underline.
 * @attr {string} brand - A `#hex` colour or JSON `{color, radius, font, scheme}`; builds a full theme with contrast checks.
 * @attr {number} font-scale - Scales the `--war-font-size-*` tokens between 0.5 and 3 (rem based).
 */
export class TooltipThemePropertiesBase extends TooltipDiagnosticsPropertiesBase {
  static override properties: PropertyDeclarations = {
    theme: { type: String, reflect: true },
    unstyled: { type: Boolean, reflect: true },
    palette: { type: String },
    colorScale: { attribute: false },
    brand: { type: String },
    fontScale: { type: Number, attribute: 'font-scale' },
    tokens: { attribute: false },
    variant: { type: String },
    textAlign: { type: String, attribute: 'text-align' },
    opacity: { type: Number },
    blurRadius: { type: Number, attribute: 'blur' },
    zIndex: { type: Number, attribute: 'z-index' },
    print: { type: String },
    skeleton: { type: Boolean },
    skeletonMinDuration: { type: Number, attribute: 'skeleton-min-duration' },
    perf: { type: Boolean },
    renderBudget: { type: Number, attribute: 'render-budget' },
    maxPoints: { type: Number, attribute: 'max-points' },
    sampling: { type: String },
    windowing: { type: Boolean },
    animateChanges: {
      type: Boolean,
      converter: parseDefaultTrue,
      attribute: 'animate-changes',
    },
    lazyParts: { type: Boolean, attribute: 'lazy-parts' },
    sharedObservers: {
      type: Boolean,
      converter: parseDefaultTrue,
      attribute: 'shared-observers',
    },
    lazy: { type: Boolean, converter: parseDefaultTrue },
    errorState: { type: String, attribute: 'error-state' },
    renderer: { attribute: false },
    emptyMessage: { type: String, attribute: 'empty-message' },
    invalid: { type: String },
    valueMin: { type: Number, attribute: 'value-min' },
    valueMax: { type: Number, attribute: 'value-max' },
    resizeMode: { type: String, attribute: 'resize-mode' },
    minSize: { type: Number, attribute: 'min-size' },
    testHooks: {
      type: Boolean,
      converter: parseDefaultTrue,
      attribute: 'test-hooks',
    },
    clock: { attribute: false },
    fixedLocale: { type: String, attribute: 'fixed-locale' },
  };

  /** Colour scheme; `auto` follows the nearest region and then the system. */
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';

  /** Drops the default skin and keeps behaviour. */
  declare unstyled: boolean;

  /** Named palette used for the accent of the bubble and trigger. */
  declare palette: 'blues' | 'orange-blue' | 'okabe-ito' | 'brand' | undefined;

  /** Custom palette colours (hex); wins over `palette`. */
  declare colorScale: readonly string[] | null;

  /** Brand colour (`#hex` or JSON) or object; builds a complete theme. */
  declare brand:
    | string
    | {
        color: string;
        radius?: string;
        font?: string;
        scheme?: 'light' | 'dark';
      }
    | undefined;

  /** Font scale between 0.5 and 3. */
  declare fontScale: number | undefined;

  /** Token overrides, `{ '--war-tooltip-radius': '8px' }`; unsafe values are ignored. */
  declare tokens: Record<string, string> | null;

  /** Theme-following, fixed contrast, brand or compact label appearance. */
  declare variant: 'auto' | 'dark' | 'light' | 'brand' | 'label';

  /** Logical alignment of the wrapped tooltip text. */
  declare textAlign: 'start' | 'center' | 'end';

  /** Backdrop opacity. Lower values are clamped to preserve readability. */
  declare opacity: number | null;

  /** Backdrop blur radius in CSS pixels. */
  declare blurRadius: number | null;

  /** CSS stacking index for non-top-layer containers. */
  declare zIndex: number | null;

  /** Selects whether to display the authored print slot in print media. */
  declare print: 'hide' | 'static';

  /** Shows a reserved placeholder while loading. */
  declare skeleton: boolean;

  /** Minimum time a shown skeleton remains visible in milliseconds. */
  declare skeletonMinDuration: number;

  /** Records render timings so `diagnostics()` can compare them with `renderBudget`. */
  declare perf: boolean;

  /** Frame budget for one render, in milliseconds. */
  declare renderBudget: number;

  /** Largest number of chart points kept for lookups; the rest are summarised. */
  declare maxPoints: number;

  /** How points beyond `maxPoints` are reduced. */
  declare sampling: 'head' | 'stride' | 'extremes';

  /** Looks up the nearest point in a sorted window instead of scanning every point. */
  declare windowing: boolean;

  /** Flashes changed content; reduced motion always wins. */
  declare animateChanges: boolean;

  /** Creates the heavy optional parts only once the tooltip is visible or shown. */
  declare lazyParts: boolean;

  /** Shares one resize and one intersection observer between tooltips. */
  declare sharedObservers: boolean;

  /** Loads rare features on first use; `false` preloads them when attached. */
  declare lazy: boolean;

  /** `silent` keeps the last good view and the error event but shows no message. */
  declare errorState: 'show' | 'silent';

  /** Custom text renderer; failures are contained and the last good text is kept. */
  declare renderer:
    | ((context: { content: string; value: number; open: boolean }) => string)
    | null;

  /** Text shown, with what to do next, when there is nothing to display. */
  declare emptyMessage: string;

  /** Text shown, with what to do next, when the value cannot be displayed. */
  declare invalid: string;

  /** Smallest valid `value`; lower numbers are invalid. */
  declare valueMin: number | null;

  /** Largest valid `value`; higher numbers are invalid. */
  declare valueMax: number | null;

  /** Observes the parent container, the viewport or nothing. */
  declare resizeMode: 'off' | 'container' | 'viewport';

  /** Container width in pixels below which the bubble drops secondary detail. */
  declare minSize: number;

  /** Writes stable `data-testid` values on parts and records the event log. */
  declare testHooks: boolean;

  /** Fake time source for timers, frames and timestamps. */
  declare clock: {
    now(): number;
    setTimeout(callback: () => void, delay: number): unknown;
    clearTimeout(handle: unknown): void;
    frame?(callback: () => void): unknown;
    cancelFrame?(handle: unknown): void;

  } | null;

  /** Locale for numbers, dates and messages, independent of the page. */
  declare fixedLocale: string;

  constructor() {
    super();
    this.theme = 'auto';
    this.unstyled = false;
    this.palette = undefined;
    this.colorScale = null;
    this.brand = undefined;
    this.fontScale = undefined;
    this.tokens = null;
    this.variant = 'auto';
    this.textAlign = 'start';
    this.opacity = null;
    this.blurRadius = null;
    this.zIndex = null;
    this.print = 'hide';
    this.skeleton = false;
    this.skeletonMinDuration = 180;
    this.perf = false;
    this.renderBudget = 16;
    this.maxPoints = 10000;
    this.sampling = 'stride';
    this.windowing = false;
    this.animateChanges = true;
    this.lazyParts = false;
    this.sharedObservers = true;
    this.lazy = true;
    this.errorState = 'show';
    this.renderer = null;
    this.emptyMessage = '';
    this.invalid = '';
    this.valueMin = null;
    this.valueMax = null;
    this.resizeMode = 'off';
    this.minSize = 0;
    this.testHooks = true;
    this.clock = null;
    this.fixedLocale = '';
  }
}
