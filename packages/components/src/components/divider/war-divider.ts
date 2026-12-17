import { type CSSResultGroup, type PropertyValues, nothing } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import type { ResponsiveRule, WarDividerBreakpoint, WarDividerContext } from './divider-contexts.js';
import { Messages, type MessageValues } from '@warlockcode/warui-core';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { FrameMeter, LazyFeature, observeVisible, systemClock, type WarDividerDiagnostics, type WarDividerFrameReport } from './reliability.js';
import { en as dividerEnglish } from '@warlockcode/warui-core/i18n/messages/divider';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import { logEvent } from '../../base/event-log.js';
import type { WarDividerAnnounceLevel, WarDividerTextAlternative, WarDividerKeyBinding, WarDividerKeyboardAlternative, WarDividerItem, WarDividerLabelPosition, WarDividerLabelOrientation, WarDividerOffset, WarDividerOrientation, WarDividerLineStyle, WarDividerGradient, WarDividerInset, WarDividerSpacing, WarDividerCap, WarDividerPattern, WarDividerAlign, WarDividerSelfAlign, WarDividerVariant, Resize } from './divider-types.js';

import { getDividerHost } from './divider-host.js';
import { DIVIDER_PROPERTIES } from './divider-properties.js';
import { DIVIDER_LAYOUT_STYLES } from './divider-styles-layout.js';
import { DIVIDER_APPEARANCE_STYLES } from './divider-styles-appearance.js';
import { DIVIDER_STATES_STYLES } from './divider-styles-states.js';
import { error, errorState, retry, loadProvided, fail, updateItems, pause, resume, dataState, visibleItems, cleanItems } from './divider-data.js';
import { perf, diagnostics, getState, eventLog, destroy, exportState, observeContainer, stopObserving } from './divider-diagnostics.js';
import { limitInfo, resolvedContext, resolvedHideBelow, resolvedSelfAlign, resolvedVariant, hiddenByBreakpoint, limits, resolvedValue, matchesMin, rules, closeQueries, onViewport, syncQueries, applyOrientation, setValue, resizeHost, resolvedOrientation } from './divider-responsive.js';
import { effectiveLocale, resolvedDirection, setMessages, formatMessage, pluralCategory, sortLabels, pseudoText } from './divider-locale.js';
import { convertUnit, abbreviateLabel, formatValue, needsTallLineHeight, labelText, labelled } from './divider-formatting.js';
import { contextDecorative, applyRole, syncScope, resolvedAnnounceLevel, resolvedTextAlternative, resolvedMotion, accessibleName, keymap, keymapHelp, keyboardAlternatives, describe, labelledByText, resolveName, syncSemantics } from './divider-semantics.js';
import { snapshot, diff, summarise, announce, describeChanges } from './divider-announce.js';
import { showTooltip, hideTooltip, onDocumentKey, onKeydown, onFocusIn, onFocusOut, toggle, triggerAction, syncState, onTooltip, onSlot, onToggle, activate } from './divider-interaction.js';
import { neighbourEmpty, evaluateEmpty, syncEmptyRule, willUpdate, updated } from './divider-lifecycle.js';
import { lineStyles, render, renderDivider, renderStatus, renderDescription } from './divider-render.js';

export type { WarDividerAnnounceLevel, WarDividerTextAlternative, WarDividerMotion, WarDividerKeyBinding, WarDividerKeyboardAlternative, WarDividerItem, WarDividerItemState, WarDividerLabelPosition, WarDividerLabelOrientation, WarDividerOffset, WarDividerOrientation, WarDividerLineStyle, WarDividerGradient, WarDividerInset, WarDividerSpacing, WarDividerCap, WarDividerPattern, WarDividerAlign, WarDividerSelfAlign, WarDividerVariant } from './divider-types.js';
export { WAR_DIVIDER_KEYMAP, parseThickness, parseLength } from './divider-constants.js';

registerMessages('divider', 'en', dividerEnglish);

export type { WarDividerBreakpoint, WarDividerContext };

/**
 * Line that separates content, horizontal or vertical.
 * @tag war-divider
 * @attr {WarDividerOrientation} orientation - `horizontal | vertical`; invalid values fall back to `horizontal`.
 * @attr {WarDividerLineStyle} line-style - `solid | dashed | dotted | double`; invalid values fall back to `solid`.
 * @attr {string} thickness - `thin | medium | thick` or pixels (`3`, `3px`); invalid values are ignored.
 * @attr {string} length - Fixed or percent length (`120px`, `50%`); invalid values are ignored.
 * @attr {WarDividerAlign} align - Placement of a shorter line: `start | center | end`.
 * @attr {string} tone - Colour role from the shared vocabulary; defaults to a subtle border colour.
 * @attr {number} opacity - Line opacity from 0 to 1; invalid values are ignored.
 * @attr {WarDividerGradient} gradient - `none | fade | fade-start | fade-end`.
 * @attr {WarDividerInset} inset - `none | start | both`; indents the line from the inline start or both sides.
 * @attr {WarDividerSpacing} spacing - Space around the line: `none | xs | sm | md | lg | xl`.
 * @attr {WarDividerCap} cap - `butt | round`.
 * @attr {WarDividerPattern} pattern - `none | wavy | zigzag | unread`; `unread` styles a new-messages marker with the danger tone.
 * @attr {boolean} hairline - One device pixel, crisp at any density.
 * @attr {boolean} draw-in - Draws the line in when it enters the viewport; instant under reduced motion.
 * @attr {string} label - Text label shown on the line; truncates with an ellipsis.
 * @attr {WarDividerLabelPosition} label-position - `start | center | end`; invalid values fall back to `center`.
 * @attr {WarDividerOffset} label-offset - Spacing token between the label and the line start; invalid values are ignored.
 * @attr {boolean} label-background - Surface-coloured label background so the line looks cut.
 * @attr {WarDividerLabelOrientation} label-orientation - `upright | rotated` on vertical dividers.
 * @attr {string} heading - Heading level `1`-`6`; renders the label as a section title.
 * @attr {string} action - Text of an action button; fires `war-divider-action`.
 * @attr {number} count - Counted label, announced politely when it changes.
 * @attr {string} date - ISO date shown as a locale-aware label (`Today`, `Yesterday`).
 * @attr {string} locale - BCP 47 locale for labels, dates and numbers; defaults to `lang` or the page.
 * @attr {string} numbering-system - Numbering system such as `arab` or `deva`.
 * @attr {string} calendar - Optional Intl calendar for dates.
 * @attr {string} time-zone - Optional IANA time zone for dates.
 * @attr {string} currency - ISO currency code for numeric labels.
 * @attr {string} unit - Intl unit identifier for numeric labels.
 * @attr {string} unit-system - `metric | imperial`; converts a supported unit for display only.
 * @attr {string} writing-mode - CSS writing mode for the label.
 * @attr {string} pseudo-locale - `off | expand | mirror | full`; visual stress mode for localization QA.
 * @attr {string} bidi - `isolate | plaintext | none`; label text is isolated by default.
 * @prop {Intl.NumberFormatOptions} numberFormat - Locale-aware number formatting options.
 * @fires {CustomEvent<{locale:string,direction:string}>} war-localechange - Effective locale or direction changed.
 * @attr {boolean} collapsible - Label becomes a toggle; exposes `aria-expanded` and fires `war-divider-toggle`.
 * @attr {boolean} expanded - Collapsible state, defaults to true.
 * @attr {number} max-lines - Wraps the label onto at most this many lines (1-6); overflow is exposed in the title.
 * @attr {string} theme - `light | dark | auto | high-contrast`; scopes the theme to this divider (mirrors `data-war-theme`). `auto` and invalid values inherit.
 * @attr {string} density - `compact | normal | comfortable`; scopes the density (mirrors `data-war-density`). Invalid values inherit.
 * @attr {string} size - `sm | md | lg`; scales the label text. Invalid values fall back to `md`.
 * @attr {string} data-state - Reflected state: space separated `empty | labelled | collapsed | expanded`; also exposed as `:state()`.
 * @attr {WarDividerContext} for - Layout context preset: `list | menu | toolbar | section | form | table`. `list` hides the divider after the last item, `menu` and `toolbar` also hide it at the edges, `toolbar` is vertical, `table` is decorative (`role="none"`). Context spacing applies while `spacing` is `none`. Invalid values are ignored.
 * @attr {WarDividerBreakpoint} hide-below - Hides the divider below `sm | md | lg | xl` (640, 768, 1024, 1280 px). Invalid values are ignored.
 * @attr {string} responsive - Orientation rules by breakpoint, for example `vertical md:horizontal`. The unprefixed entry is the base rule; invalid entries are ignored.
 * @attr {boolean} resizable - Turns the divider into a focusable splitter handle (`role="separator"` with `aria-valuenow`); arrows, Page keys, Home and End change the value, dragging works with pointer and touch.
 * @attr {number} value - Resizable position between `min` and `max`; defaults to the middle and is clamped.
 * @attr {number} min - Resizable lower limit, default 0.
 * @attr {number} max - Resizable upper limit, default 100.
 * @attr {number} step - Resizable keyboard step, default 1.
 * @attr {WarDividerVariant} variant - `line | text`; `text` draws the decorative text token `--war-divider-text` instead of a line. Invalid values fall back to `line`.
 * @attr {WarDividerSelfAlign} self-align - Alignment of the divider as a flex or grid child: `start | center | end | stretch`. Invalid values are ignored.
 * @fires {CustomEvent<{value:number}>} war-resize-start - A resizable drag started.
 * @fires {CustomEvent<{value:number}>} war-resize - The resizable value changed by keyboard or drag.
 * @fires {CustomEvent<{value:number}>} war-resize-end - A resizable drag ended.
 * @cssprop --war-divider-text - Content of the `text` variant, for example `'* * *'`.
 * @cssprop --war-divider-text-spacing - Letter spacing of the `text` variant.
 * @attr {boolean} decorative - Hides the line from assistive tools (`role=none`, `aria-hidden`). Default false: a labelled or plain divider is exposed as a separator.
 * @attr {string} print-mode - `auto | hide | black`; `hide` omits the line in print, `black` prints it in black.
 * @attr {string} surface - `auto | strong`; `strong` uses the stronger border token for busy surfaces.
 * @attr {boolean} hide-when-empty - Hides the divider when the previous or next sibling is missing or empty.
 * @attr {number} render-budget - Frame budget in ms for `perf`; default 16.
 * @attr {boolean} test-hooks - Adds `data-testid` hooks and records `eventLog`.
 * @attr {string} fixed-locale - Pins the locale for identical output everywhere.
 * @attr {string} resize-mode - `observe | off`.
 * @attr {number} min-size - Width in px below which the compact layout applies.
 * @attr {boolean} invalid - Shows the invalid-data state.
 * @attr {string} empty-content - Text shown for an empty `items` list.
 * @attr {boolean} lazy-parts - Creates the item list only when visible.
 * @attr {boolean} lazy - Loads rare features on first use.
 * @attr {boolean} diagnose - Collects local diagnostics.
 * @attr {number} max-points - Largest number of items drawn; 0 is unlimited.
 * @attr {string} sampling - `window | sample | aggregate`.
 * @attr {number} window-start - First item of the window.
 * @attr {boolean} animate-updates - Animates updates; false makes the divider static.
 * @attr {boolean} loading - Shows a skeleton line and sets `aria-busy`.
 * @attr {string} announce-level - `off | minimal | verbose`; how much is announced through the single polite live region. Defaults to `minimal`.
 * @attr {string} text-alternative - `none | visible | sr-only`; renders the description as text, visible or only for assistive technology. Defaults to `none`.
 * @attr {string} motion - `auto | reduce | full`; `auto` follows the system preference. Defaults to `auto`.
 * @attr {boolean} show-on-focus - Shows the tooltip when the label control gains focus. Defaults to true.
 * @attr {boolean} touch-targets - Enlarges the toggle and action to at least 44 CSS pixels and lets the label wrap.
 * @fires {CustomEvent<{type:string}>} war-divider-interaction - Plain, telemetry-free report of each toggle or action, after the specific event.
 * @fires {CustomEvent<{key:string,action:string}>} war-divider-key - A documented key was pressed on a control.
 * @slot tooltip - Text used as the label tooltip.
 * @slot - Rich label content.
 * @slot icon - Icon beside the label.
 * @slot action - Custom action content.
 * @fires {CustomEvent<{error:unknown,message:string}>} war-divider-error - The items provider or label formatter failed; the last good items stay.
 * @fires {CustomEvent<{width:number,height:number,compact:boolean}>} war-divider-size - The container size changed.
 * @fires {CustomEvent<{feature:string,state:string}>} war-divider-feature-state - A lazily loaded feature changed state.
 * @fires {CustomEvent<Record<string, never>>} war-divider-action - The action button was activated.
 * @fires {CustomEvent<{expanded:boolean}>} war-divider-toggle - The collapsible state changed.
 * @csspart label - Label wrapper.
 * @csspart icon - Icon slot wrapper.
 * @csspart text - Label text.
 * @csspart action - Action button.
 * @csspart toggle - Collapsible toggle button.
 * @csspart line - The drawn line.
 * @csspart tooltip - Details shown on hover or focus.
 * @csspart description - Text alternative of the divider.
 * @cssprop --war-divider-color - Custom line colour.
 * @cssprop --war-divider-duration - Draw-in duration.
 * @cssprop --war-divider-gap - Space around the divider.
 * @cssprop --war-divider-label-gap - Space between label and line.
 * @cssprop --war-divider-label-color - Label colour.
 * @cssprop --war-divider-label-font-size - Label font size.
 * @cssprop --war-divider-label-font-weight - Label font weight.
 * @cssprop --war-divider-label-background - Label background when `label-background` is set.
 * @cssprop --war-divider-label-radius - Label corner radius.
 * @cssprop --war-divider-label-padding - Label inline padding.
 */
export class WarDivider extends WarElement {
  /** Loaded when `resizable` is set; `divider/full` loads all. */
  static override features = defineFeatures({
    resize: {
      props: { resizable: false },
      load: () => import('./features/resize.js'),
    },
  });

  static override properties = DIVIDER_PROPERTIES;

  static override styles: CSSResultGroup = [
    WarElement.styles,
    DIVIDER_LAYOUT_STYLES,
    DIVIDER_APPEARANCE_STYLES,
    DIVIDER_STATES_STYLES,
  ];

  declare orientation: string;

  declare locale: string | undefined;

  declare numberingSystem: string | undefined;

  declare numberFormat: Intl.NumberFormatOptions | undefined;

  declare calendar: string | undefined;

  declare timeZone: string | undefined;

  declare currency: string | undefined;

  declare unit: string | undefined;

  declare unitSystem: 'metric' | 'imperial' | undefined;

  declare writingMode: string | undefined;

  declare pseudoLocale: 'off' | 'expand' | 'mirror' | 'full' | undefined;

  declare bidi: 'isolate' | 'plaintext' | 'none' | undefined;

  declare lineStyle: string;

  declare thickness: string | undefined;

  declare length: string | undefined;

  declare align: string;

  declare tone: string | undefined;

  declare opacity: string | undefined;

  declare gradient: string;

  declare inset: string;

  declare spacing: string;

  declare cap: string;

  declare pattern: string;

  declare hairline: boolean;

  declare drawIn: boolean;

  declare label: string | undefined;

  declare labelPosition: string;

  declare labelOffset: string | undefined;

  declare decorative: boolean;

  declare printMode: string | undefined;

  declare surface: string | undefined;

  declare hideWhenEmpty: boolean;

  declare loading: boolean;

  declare items:
    | readonly (string | { label?: string; tone?: string; hidden?: boolean })[]
    | undefined;

  declare theme: string | undefined;

  private siblingObserver: MutationObserver | undefined;

  declare density: string | undefined;

  declare size: string | undefined;

  declare labelBackground: boolean;

  private internals: ElementInternals | undefined;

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

  private readonly live = new LiveRegionController(this, { debounce: 0 });

  declare announceLevel: string;

  declare textAlternative: string;

  declare motion: string;

  declare showOnFocus: boolean;

  declare touchTargets: boolean;

  /** Summary produced by the last `describeChanges()` call. */
  declare changeSummary: string;

  declare tooltipOpen: boolean;

  private queue: string[] = [];

  private queueTimer: number | undefined;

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

  /** How a long list is reduced: `window`, `sample` or `aggregate`. */
  declare sampling: string;

  /** First item of the window when `sampling` is `window`. */
  declare windowStart: number;

  /** Animates updates. When false the divider is static whatever the motion preference. */
  declare animateUpdates: boolean;

  /** Replaceable timer source for repeatable tests. */
  declare clock: {
    now(): number;
    setTimeout(callback: () => void, delay?: number): number;
    clearTimeout(handle: number | undefined): void;
  };

  /** Produces the items. A failure shows an error state and keeps the last good items. */
  declare itemsProvider:
    | (() =>
        | readonly (
            string | { label?: string; tone?: string; hidden?: boolean }
          )[]
        | Promise<
            readonly (
              string | { label?: string; tone?: string; hidden?: boolean }
            )[]
          >)
    | undefined;

  /** Custom label renderer. A throw is contained and the last good items stay. */
  declare labelFormatter:
    ((label: string, index: number) => string) | undefined;

  declare private partsReady: boolean;

  declare private providing: boolean;

  declare private failure: unknown;

  /** True while `updateItems()` calls are queued instead of applied. */
  declare paused: boolean;

  private queuedItems: readonly (string | WarDividerItem)[] | undefined;

  private readonly meter = new FrameMeter();

  private diagRenders = 0;

  private diagWarnings: string[] = [];

  private readonly log: { name: string; detail: unknown; at: number }[] = [];

  private logCount = 0;

  private attempt = 0;

  private providedLoaded = false;

  private pendingFailure: { error: unknown } | undefined;

  private lastGood: WarDividerItem[] = [];

  private readonly exporter = new LazyFeature(
    () => import('./export-state.js'),
    (state) => {
      this.featureState = state;
      this.setAttribute('feature-state', state);
      this.emit('divider-feature-state', { feature: 'export', state });
    },
  );

  /** State of the lazily loaded export feature. */
  featureState: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';

  private initialised = false;

  private announceBase: Record<string, string> = {};

  private describeBase: Record<string, string> = {};

  private authorLabel: string | null = null;

  private lastWritten: string | null = null;

  private nameStripped = false;

  private resolvedName = '';

  private warnedName = false;

  private hadFocus = false;

  private lastLoading = false;

  declare pixelRatio: number;

  private observer: IntersectionObserver | undefined;

  declare for: string | undefined;

  declare hideBelow: string | undefined;

  declare responsive: string | undefined;

  declare resizable: boolean;

  declare value: number | undefined;

  declare min: number | undefined;

  declare max: number | undefined;

  declare step: number | undefined;

  declare variant: string;

  declare selfAlign: string | undefined;

  private readonly catalog = new Messages();

  private readonly i18n = new LocalizeController(this, this.catalog);

  private lastLocale: string | undefined;

  private langOwned = false;

  private autoRole = false;

  private autoTabindex = false;

  private baseOrientation: string | undefined;

  private queries = new Map<number, MediaQueryList>();

  private queryKey = '';

  private drag:
    | { pointer: number; start: number; origin: number; size: number }
    | undefined;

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
    this.sampling = 'window';
    this.windowStart = 0;
    this.animateUpdates = true;
    this.clock = systemClock;
    this.itemsProvider = undefined;
    this.labelFormatter = undefined;
    this.partsReady = false;
    this.providing = false;
    this.failure = undefined;
    this.paused = false;
    this.resizable = false;
    this.variant = 'line';
    this.addEventListener('keydown', this.onResizeKey);
    this.addEventListener('pointerdown', this.onPointerDown);
    this.addEventListener('pointermove', this.onPointerMove);
    this.addEventListener('pointerup', this.onPointerEnd);
    this.addEventListener('pointercancel', this.onPointerEnd);
    this.orientation = 'horizontal';
    this.lineStyle = 'solid';
    this.align = 'center';
    this.gradient = 'none';
    this.inset = 'none';
    this.spacing = 'none';
    this.cap = 'butt';
    this.pattern = 'none';
    this.hairline = false;
    this.drawIn = false;
    this.labelPosition = 'center';
    this.labelBackground = false;
    this.labelOrientation = 'upright';
    this.collapsible = false;
    this.expanded = true;
    this.decorative = false;
    this.hideWhenEmpty = false;
    this.loading = false;
    this.hasSlotted = false;
    this.tooltip = '';
    this.drawn = false;
    this.pixelRatio = 1;
    this.announceLevel = 'minimal';
    this.textAlternative = 'none';
    this.motion = 'auto';
    this.showOnFocus = true;
    this.touchTargets = false;
    this.changeSummary = '';
    this.tooltipOpen = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.autoRole = !this.hasAttribute('role');
    if (this.autoRole) this.setAttribute('role', 'separator');
    this.autoTabindex = !this.hasAttribute('tabindex');
    this.disposables.add(() => {
      this.attempt += 1;
      this.clock.clearTimeout(this.queueTimer);
      this.queueTimer = undefined;
      this.queue = [];
      this.hideTooltip();
    });
    try {
      this.internals ??= this.attachInternals();
    } catch {
      this.internals = undefined;
    }
    this.pixelRatio = this.ownerDocument.defaultView?.devicePixelRatio || 1;
    this.disposables.add(() => this.stopObserving());
    this.disposables.add(() => this.closeQueries());
    this.queryKey = '';
    this.requestUpdate();
    this.disposables.add(() => this.siblingObserver?.disconnect());
    this.observeContainer();
    if (this.lazyParts && !this.partsReady)
      this.disposables.add(
        observeVisible(this, () => {
          this.partsReady = true;
        }),
      );
    if (!this.lazy) void this.exporter.load();
  }

  /** Timing of recent updates against the frame budget. */
  get perf(): WarDividerFrameReport { return perf(getDividerHost(this)); }

  protected override performUpdate(): void {
    const started = this.clock.now();
    super.performUpdate();
    const took = this.clock.now() - started;
    this.meter.budget = FrameMeter.validBudget(this.renderBudget);
    this.meter.record(took);
    if (this.diagnose) {
      this.diagRenders += 1;
      if (took > this.meter.budget && this.diagWarnings.length < 20)
        this.diagWarnings.push(
          `update took ${took.toFixed(1)} ms, over the ${this.meter.budget} ms budget`,
        );
    }
  }

  /** Local timings and warnings. Disabled unless `diagnose` is set; nothing is ever sent anywhere. */
  diagnostics(): WarDividerDiagnostics { return diagnostics(getDividerHost(this)); }

  /** Complete snapshot of the public state, for tests and diagnostics. */
  getState(): Readonly<Record<string, unknown>> { return getState(getDividerHost(this)); }

  /** Recent events, newest last. Recorded only while `testHooks` is on. */
  get eventLog(): readonly { name: string; detail: unknown; at: number }[] { return eventLog(getDividerHost(this)); }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    this.logCount += 1;
    if (this.testHooks) logEvent(this.log, name, detail, this.logCount, 'name');
    return super.emit(name, detail, options);
  }

  /** Release everything now and remove the element. Focus moves to the parent. Safe to call twice. */
  destroy(): void { destroy(getDividerHost(this)); }

  /** Last error from the items provider or the label formatter. */
  get error(): Error | undefined { return error(getDividerHost(this)); }

  /** `error` while the last attempt failed, otherwise `none`. */
  get errorState(): 'none' | 'error' { return errorState(getDividerHost(this)); }

  /** Try again after a failure. Resolves true when the provider and formatter now work. */
  async retry(): Promise<boolean> { return retry(getDividerHost(this)); }

  private async loadProvided(): Promise<boolean> { return loadProvided(getDividerHost(this)); }

  private fail(error: unknown): void { fail(getDividerHost(this), error); }

  /** Replace the items, or queue them while paused. Only the changed parts render. */
  updateItems(items: readonly (string | WarDividerItem)[]): void { updateItems(getDividerHost(this), items); }

  /** Stop applying `updateItems()`. The latest items are kept and applied on `resume()`. */
  pause(): void { pause(getDividerHost(this)); }

  resume(): void { resume(getDividerHost(this)); }

  /** Export the state as text. The feature loads on first use and falls back to plain JSON if loading fails. */
  async exportState(format: 'json' | 'csv' = 'json'): Promise<string> { return exportState(getDividerHost(this), format); }

  private observeContainer(): void { observeContainer(getDividerHost(this)); }

  /** Data state of `items`: loading, empty, invalid, partial or ready. */
  get dataState() { return dataState(getDividerHost(this)); }

  /** What `max-points` and `sampling` leave out of the drawn list. */
  get limitInfo() { return limitInfo(getDividerHost(this)); }

  /** Resolved layout context, or undefined when `for` is unset or invalid. */
  get resolvedContext(): WarDividerContext | undefined { return resolvedContext(getDividerHost(this)); }

  /** Resolved breakpoint of `hide-below`, or undefined when invalid. */
  get resolvedHideBelow(): WarDividerBreakpoint | undefined { return resolvedHideBelow(getDividerHost(this)); }

  /** Resolved `self-align`, or undefined when invalid. */
  get resolvedSelfAlign(): WarDividerSelfAlign | undefined { return resolvedSelfAlign(getDividerHost(this)); }

  /** Resolved variant; invalid values fall back to `line`. */
  get resolvedVariant(): WarDividerVariant { return resolvedVariant(getDividerHost(this)); }

  /** Whether the divider is currently hidden by `hide-below`. */
  get hiddenByBreakpoint(): boolean { return hiddenByBreakpoint(getDividerHost(this)); }

  /** Resizable limits after validation. */
  get limits() { return limits(getDividerHost(this)); }

  /** Resizable value, clamped into the limits; defaults to the middle. */
  get resolvedValue(): number { return resolvedValue(getDividerHost(this)); }

  private matchesMin(min: number): boolean { return matchesMin(getDividerHost(this), min); }

  private rules(): ResponsiveRule[] { return rules(getDividerHost(this)); }

  private closeQueries(): void { closeQueries(getDividerHost(this)); }

  private onViewport = (): void => onViewport(getDividerHost(this));

  /** One media query per distinct minimum width, shared by hide-below and responsive. */
  private syncQueries(): void { syncQueries(getDividerHost(this)); }

  private applyOrientation(changed: PropertyValues<this>): void { applyOrientation(getDividerHost(this), changed); }

  /** True when the layout context makes the divider purely decorative (`for="table"`). */
  private get contextDecorative(): boolean { return contextDecorative(getDividerHost(this)); }

  private applyRole(): void { applyRole(getDividerHost(this)); }

  private setValue(value: number): void { setValue(getDividerHost(this), value); }

  private onResizeKey = (event: KeyboardEvent): void =>
    this.feature<Resize>('resize')?.onKey(this.resizeHost(), event);

  private onPointerDown = (event: PointerEvent): void =>
    this.feature<Resize>('resize')?.onDown(this.resizeHost(), event);

  private onPointerMove = (event: PointerEvent): void =>
    this.feature<Resize>('resize')?.onMove(this.resizeHost(), event);

  private onPointerEnd = (event: PointerEvent): void =>
    this.feature<Resize>('resize')?.onEnd(this.resizeHost(), event);

  /** The members the resize feature reads and writes. */
  private resizeHost() { return resizeHost(getDividerHost(this)); }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    for (const dispose of this.disposables) dispose();
    this.disposables.clear();
  }

  /** Orientation after validation. */
  get resolvedOrientation(): WarDividerOrientation { return resolvedOrientation(getDividerHost(this)); }

  /** Effective canonical BCP 47 locale for this divider. */
  get effectiveLocale(): string { return effectiveLocale(getDividerHost(this)); }

  /** Writing direction after `dir`, label auto-detection, locale, and inheritance. */
  get resolvedDirection(): 'ltr' | 'rtl' { return resolvedDirection(getDividerHost(this)); }

  /** Registers locale messages. Invalid templates are returned by key. */
  setMessages(locale: string, messages: Readonly<Record<string, unknown>>,): Record<string, string[]> { return setMessages(getDividerHost(this), locale, messages); }

  /** Formats a built-in or custom plural/select message. */
  formatMessage(key: string, values?: MessageValues): string { return formatMessage(getDividerHost(this), key, values); }

  /** Locale plural category. */
  pluralCategory(count: number): Intl.LDMLPluralRule { return pluralCategory(getDividerHost(this), count); }

  /** Sorts labels using locale collation; empty values stay at the end. */
  sortLabels(labels: readonly (string | null | undefined)[]): string[] { return sortLabels(getDividerHost(this), labels); }

  /** Converts supported measurements for display without changing the source value. */
  private convertUnit(value: number, unit: string, system: string | undefined,): { value: number; unit: string } { return convertUnit(getDividerHost(this), value, unit, system); }

  /** Locale-aware abbreviation using whole graphemes. */
  abbreviateLabel(value: string, max = 24): string { return abbreviateLabel(getDividerHost(this), value, max); }

  /** Formats a displayed value while leaving the underlying count untouched. */
  formatValue(value: number): string { return formatValue(getDividerHost(this), value); }

  private get needsTallLineHeight(): boolean { return needsTallLineHeight(getDividerHost(this)); }

  private pseudoText(value: string): string { return pseudoText(getDividerHost(this), value); }

  private get labelText(): string { return labelText(getDividerHost(this)); }

  /** True when the divider shows any label content. */
  get labelled(): boolean { return labelled(getDividerHost(this)); }

  private syncScope(name: string, value: string | undefined, allowed: readonly string[],): void { syncScope(getDividerHost(this), name, value, allowed); }

  /** Items that are rendered: hidden items are dropped. */
  private get visibleItems(): WarDividerItem[] { return visibleItems(getDividerHost(this)); }

  /** Items that are well formed and not hidden; bad entries never throw. */
  private get cleanItems(): WarDividerItem[] { return cleanItems(getDividerHost(this)); }

  /** Verbosity after validation. */
  get resolvedAnnounceLevel(): WarDividerAnnounceLevel { return resolvedAnnounceLevel(getDividerHost(this)); }

  /** Text alternative mode after validation. */
  get resolvedTextAlternative(): WarDividerTextAlternative { return resolvedTextAlternative(getDividerHost(this)); }

  /** Motion after resolving `auto` against the system preference: `reduce` or `full`. */
  get resolvedMotion(): 'reduce' | 'full' { return resolvedMotion(getDividerHost(this)); }

  /** Accessible name: `aria-labelledby`, then `aria-label`, then the label text. Empty when decorative. */
  get accessibleName(): string { return accessibleName(getDividerHost(this)); }

  /** Keys that apply to the controls currently rendered. */
  get keymap(): readonly WarDividerKeyBinding[] { return keymap(getDividerHost(this)); }

  /** The key map as help text, one line per key. */
  get keymapHelp(): string { return keymapHelp(getDividerHost(this)); }

  /** Each pointer-only behaviour and the path that works without a pointer. */
  get keyboardAlternatives(): readonly WarDividerKeyboardAlternative[] { return keyboardAlternatives(getDividerHost(this)); }

  /** Plain-text description of the line, label and spacing; always matches the visual state. */
  describe(): string { return describe(getDividerHost(this)); }

  private labelledByText(): string { return labelledByText(getDividerHost(this)); }

  private resolveName(): string { return resolveName(getDividerHost(this)); }

  private syncSemantics(): void { syncSemantics(getDividerHost(this)); }

  private snapshot(): Record<string, string> { return snapshot(getDividerHost(this)); }

  private diff(before: Record<string, string>, after: Record<string, string>, skip: readonly string[] = [],): string[] { return diff(getDividerHost(this), before, after, skip); }

  private summarise(changes: string[]): string { return summarise(getDividerHost(this), changes); }

  /**
   * Announces a message through the polite live region. Messages sent in a
   * short burst are grouped into one. Does nothing when `announce-level` is `off`.
   */
  announce(message: string): void { announce(getDividerHost(this), message); }

  /**
   * Describes in words what changed since the previous call (or since the first
   * render), announces it politely and stores it in `changeSummary`.
   */
  describeChanges(): string { return describeChanges(getDividerHost(this)); }

  /** Moves focus to the first control; a plain separator has none and is left alone. */
  override focus(options?: FocusOptions): void {
    const target = this.shadowRoot?.querySelector<HTMLElement>(
      'button.toggle, button.action',
    );
    if (target) target.focus(options);
    else super.focus(options);
  }

  private restoreFocus(): void {
    const target = this.shadowRoot?.querySelector<HTMLElement>(
      'button.toggle, button.action',
    );
    if (target) {
      target.focus();
      return;
    }
    if (!this.hasAttribute('tabindex')) {
      this.setAttribute('tabindex', '-1');
      this.addEventListener('blur', () => this.removeAttribute('tabindex'), {
        once: true,
      });
    }
    super.focus();
  }

  /** Shows the tooltip details when there are any. */
  showTooltip(): void { showTooltip(getDividerHost(this)); }

  /** Hides the tooltip details. */
  hideTooltip(): void { hideTooltip(getDividerHost(this)); }

  private onDocumentKey = (event: KeyboardEvent): void => onDocumentKey(getDividerHost(this), event);

  private onKeydown = (event: KeyboardEvent): void => onKeydown(getDividerHost(this), event);

  private onPointerEnter = (): void => this.showTooltip();

  private onPointerLeave = (): void => this.hideTooltip();

  private onFocusIn = (): void => onFocusIn(getDividerHost(this));

  private onFocusOut = (event: FocusEvent): void => onFocusOut(getDividerHost(this), event);

  private neighbourEmpty(node: Element | null): boolean { return neighbourEmpty(getDividerHost(this), node); }

  private evaluateEmpty = (): void => evaluateEmpty(getDividerHost(this));

  private syncEmptyRule(): void { syncEmptyRule(getDividerHost(this)); }

  /** Toggles the collapsible state, or sets it when `force` is given. Returns the new state. */
  toggle(force?: boolean): boolean { return toggle(getDividerHost(this), force); }

  /** Activates the action as a click on the action button would. */
  triggerAction(): void { triggerAction(getDividerHost(this)); }

  private syncState(): void { syncState(getDividerHost(this)); }

  private onTooltip = (event: Event): void => onTooltip(getDividerHost(this), event);

  private onSlot = (): void => onSlot(getDividerHost(this));

  private onToggle = (): void => onToggle(getDividerHost(this));

  private activate = (): void => activate(getDividerHost(this));

  protected override willUpdate(changed: PropertyValues<this>): void { willUpdate(getDividerHost(this), changed); }

  /** Hides a menu divider that directly follows another unlabelled menu divider (empty group). */
  private syncRedundant(): void {
    const previous = this.previousElementSibling;
    const redundant =
      this.resolvedContext === 'menu' &&
      !this.labelled &&
      previous instanceof WarDivider &&
      previous.resolvedContext === 'menu' &&
      !previous.labelled &&
      !previous.hasAttribute('data-hidden');
    this.toggleAttribute('data-redundant', redundant);
  }

  protected override updated(changed: PropertyValues<this>): void { updated(getDividerHost(this), changed); }

  private stopObserving(): void { stopObserving(getDividerHost(this)); }

  private get lineStyles(): Record<string, string> { return lineStyles(getDividerHost(this)); }

  protected override render() { return render(getDividerHost(this)); }

  private renderDivider() { return renderDivider(getDividerHost(this)); }

  /** Designed states: error, loading, empty, invalid, partial and summarised data. */
  private renderStatus() { return renderStatus(getDividerHost(this)); }

  private renderDescription() { return renderDescription(getDividerHost(this)); }
}

defineWarElement('divider', WarDivider);
