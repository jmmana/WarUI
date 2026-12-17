import { nothing, type PropertyValues } from 'lit';
import { collapseGroupRequests } from './group-control.js';
import { defineWarElement } from '../../base/registration.js';
import type { WarAppearance, WarShape, WarSize, WarTone } from '../../base/variants.js';
import { collapseStyles } from './collapse-styles.js';
import { FrameMeter, LazyFeature, observeVisible, systemClock, type WarCollapseDiagnostics, type WarCollapseFeatureState, type WarCollapseFrameReport } from './reliability.js';
import { createTheme, exportCollapseTokens, type WarCollapseBrandInput, type WarCollapseBrandTheme } from './collapse-theme.js';
import { WarElement } from '../../base/war-element.js';
import { Messages } from '@warlockcode/warui-core';
import { CollapseText } from './collapse-locale.js';
import { forcedColors, reducedMotion } from '../../base/styles.js';
import { en as collapseEnglish } from '@warlockcode/warui-core/i18n/messages/collapse';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import { logEvent } from '../../base/event-log.js';
import type { WarCollapseTheme, WarCollapseDensity, WarCollapsePalette, WarCollapseSource, WarCollapseKey, WarCollapseItemState, WarCollapseAlternative, WarCollapseToggleDetail, ChangeSnapshot } from './collapse-types.js';
import { KEYMAP } from './collapse-constants.js';

import { getCollapseHost } from './collapse-host.js';
import { COLLAPSE_PROPERTIES } from './collapse-properties.js';
import { COLLAPSE_LAYOUT_STYLES } from './collapse-styles-layout.js';
import { COLLAPSE_STATES_STYLES } from './collapse-styles-states.js';
import { direction, setMessages, formatMessage, pluralCategory, sortLabels, numberLocale, metaText, headerTitle, shortenTitle, contentText, syncLang, reportLocale } from './collapse-messages.js';
import { getItemState, keyboardAlternatives, changeSummary, describe, describeChanges, announce, flush, triggerName, displayName, stateText, summaryText, snapshot, announceState } from './collapse-accessibility.js';
import { error, errorState, retry, loadProvided, showProvidedError, removeProvidedError, updateEmptyState } from './collapse-data.js';
import { perf, diagnostics, getState, eventLog, destroy, exportState, observeContainer } from './collapse-diagnostics.js';
import { exportTokens, scopedTheme, unwatchScopes, syncScopedTheme, applyBrand } from './collapse-branding.js';
import { triggerButton, toggle, show, hide, reset, syncItem, onHash, storageKey, loadOpen, saveOpen, syncHash } from './collapse-toggle.js';
import { onKeydown, usesHeaderTooltip, syncTooltip, tipEnter, tipLeave, onTriggerFocus, onTriggerBlur, onTrigger, onHeaderClick, onPointerEnter, onPointerLeave, onFocus, onPointerDown, onPointerUp } from './collapse-interaction.js';
import { previewLines, preview, updatePreview, observePreview, measure, animationDuration, runMotion, keyframes } from './collapse-animation.js';
import { willUpdate, firstUpdated, updated } from './collapse-lifecycle.js';
import { renderName, renderIcon, render } from './collapse-render.js';

export type { WarCollapseTheme, WarCollapseDensity, WarCollapsePalette, WarCollapseAnimation, WarCollapseSource, WarCollapseAnnounceLevel, WarCollapseTextAlternative, WarCollapseMotion, WarCollapseSize, WarCollapseKey, WarCollapseItemState, WarCollapseAlternative, WarCollapseToggleDetail } from './collapse-types.js';

registerMessages('collapse', 'en', collapseEnglish);

export type { WarCollapsePseudo } from './collapse-locale.js';

/**
 * Disclosure panel with a native trigger and optional animated content.
 * @tag war-collapse
 * @slot - Panel content.
 * @slot header - Supplemental header markup, composed separately from the trigger.
 * @slot actions - Independent controls at the logical end of the header.
 * @slot open-icon - Decorative icon when expanded.
 * @slot close-icon - Decorative icon when collapsed.
 * @slot loading-icon - Decorative icon while loading.
 * @slot loading - Placeholder while the panel content is loading.
 * @slot label - Trigger label. Avoid interactive descendants.
 * @slot empty - Empty panel message.
 * @csspart header - Header surface.
 * @csspart icon - Disclosure indicator.
 * @csspart trigger - Native disclosure button.
 * @csspart header - Header row.
 * @csspart title - Header title.
 * @csspart subtitle - Supporting text.
 * @csspart icon - Decorative disclosure indicator.
 * @csspart actions - Header actions container.
 * @csspart status - Text status badge.
 * @csspart progress - Progress indicator container.
 * @csspart panel - Controlled panel.
 * @csspart content - Inner content container.
 * @csspart tooltip - Hover and focus details.
 * @csspart description - Visually hidden description linked to the trigger.
 * @csspart alternative - Text alternative of the panel state.
 * @csspart live - Single polite live region.
 * @csspart label - Isolated trigger label.
 * @csspart meta - Formatted amount and date.
 * @csspart indicator - Open and closed indicator.
 * @csspart pseudo - Marker of the pseudo-locale test mode.
 * @attr {string} announce-level - `off | brief | verbose`; how much is announced.
 * @attr {string} text-alternative - `none | visible | assistive`.
 * @attr {string} motion - `auto | reduce | full`; auto follows the system preference.
 * @attr {string} size - `sm | md | lg`.
 * @attr {boolean} touch-targets - Guarantee a 44px minimum trigger size.
 * @attr {boolean} key-help - Add the key map to the trigger description.
 * @attr {string} tooltip - Details shown on hover and focus.
 * @attr {boolean} header-tooltip - Show full header text and hints when no tooltip text is specified.
 * @attr {boolean} show-on-focus - Show the tooltip on keyboard focus. Defaults to true.
 * @attr {number} item-position - 1-based position inside a set.
 * @attr {number} item-count - Size of the set.
 * @attr {string} locale - Language and formats of this element; defaults to the page language.
 * @attr {string} format-locale - Locale for numbers and dates when it differs from the language.
 * @attr {string} numbering-system - Digits to display, such as `arab` or `deva`.
 * @attr {string} amount - Number shown next to the label; digits of any system are accepted.
 * @attr {string} currency - ISO 4217 code that formats the amount as money.
 * @attr {string} unit - Intl unit, such as `kilometer`, that formats the amount.
 * @attr {string} unit-system - `metric | imperial`; converts known units.
 * @attr {string} date - Timestamp or ISO date shown next to the label.
 * @attr {boolean} relative-date - Show the date relative to now.
 * @attr {string} calendar - Calendar of the date, such as `islamic` or `buddhist`.
 * @attr {string} time-zone - IANA time zone of the date.
 * @attr {string} bidi - `auto | ltr | rtl`; direction of the isolated label.
 * @attr {boolean} isolate - Isolate the label from the surrounding direction. Defaults to true.
 * @attr {number} max-label-length - Shorten longer labels in the middle; the full name stays accessible.
 * @attr {boolean} abbreviate - Use initials instead of middle truncation.
 * @attr {string} pseudo-locale - `off | expand | mirror | full`; layout test mode.
 * @attr {string} writing-mode - `horizontal-tb | vertical-rl | vertical-lr | sideways-rl | sideways-lr`.
 * @attr {number} line-height - Line height; 0 picks one that fits the script.
 * @fires {CustomEvent<{ open: boolean; previous: boolean; source: 'trigger' | 'method' | 'property' | 'hover' | 'focus' | 'hash' | 'outside' | 'keyboard' | 'reset' }>} war-before-toggle - Cancelable user or method request.
 * @fires {CustomEvent<{ open: boolean; previous: boolean; source: 'trigger' | 'method' | 'property' | 'hover' | 'focus' | 'hash' | 'outside' | 'keyboard' | 'reset' }>} war-toggle-request - State request in controlled mode.
 * @fires {CustomEvent<{ open: boolean; previous: boolean; source: 'trigger' | 'method' | 'property' | 'hover' | 'focus' | 'hash' | 'outside' | 'keyboard' | 'reset' }>} war-toggle - Completed change following motion.
 * @fires {CustomEvent<{ key: string, action: string }>} war-key - A documented key was handled.
 * @fires {CustomEvent<{ summary: string }>} war-change-summary - A change summary was produced.
 * @fires {CustomEvent<{ key: string, move: 'previous' | 'next' }>} war-navigate - An arrow key asked to move to the previous or next item; horizontal arrows mirror in right-to-left text.
 * @fires {CustomEvent<{ locale: string, previous: string, direction: 'ltr' | 'rtl' }>} war-locale-change - The language or writing direction changed.
 * @cssproperty --war-collapse-fill - Trigger background.
 * @cssproperty --war-collapse-text - Trigger foreground.
 * @cssproperty --war-collapse-stroke - Trigger border color.
 * @cssproperty --war-collapse-panel-fill - Panel background.
 * @cssproperty --war-collapse-panel-text - Panel foreground.
 * @cssproperty --war-collapse-radius - Trigger corner radius.
 * @cssproperty --war-collapse-border-width - Trigger border width.
 * @cssproperty --war-collapse-padding - Trigger padding.
 * @cssproperty --war-collapse-content-padding - Panel padding.
 * @cssproperty --war-collapse-gap - Gap in the trigger.
 * @cssproperty --war-collapse-target-size - Minimum trigger height, bounded to at least 2.75rem.
 * @cssproperty --war-collapse-elevation - Trigger shadow.
 * @cssproperty --war-collapse-font-family - Text font family.
 * @cssproperty --war-collapse-font-size - Text font size before fontScale.
 * @cssproperty --war-collapse-font-numeric - Numeric figure style.
 * @cssproperty --war-collapse-label-weight - Trigger label weight.
 * @cssproperty --war-collapse-line-height - Text line height.
 * @cssproperty --war-collapse-focus-width - Trigger focus outline width.
 * @cssproperty --war-collapse-focus-color - Trigger focus outline color.
 * @cssproperty --war-collapse-focus-offset - Trigger focus outline offset.
 * @cssproperty --war-collapse-palette-accent - Leading edge color.
 * @cssproperty --war-collapse-palette-width - Leading edge width.
 * @fires war-collapse-change - Completed state with the panel ID.
 * @fires war-collapse-interaction - Plain local interaction details.
 */
export class WarCollapse extends WarElement {
  /** Loaded when `persistKey` is set; `collapse/full` loads all. */
  static override features = defineFeatures({
    persist: {
      props: { persistKey: undefined },
      load: () => import('./features/persist.js'),
    },
  });

  static override properties = COLLAPSE_PROPERTIES;

  static override styles = [
    WarElement.styles,
    forcedColors,
    reducedMotion,
    COLLAPSE_LAYOUT_STYLES,
    COLLAPSE_STATES_STYLES,
    collapseStyles,
  ];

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

  /** Replaceable timer source, for repeatable tests. */
  declare clock: {
    now(): number;
    setTimeout(callback: () => void, delay?: number): number;
    clearTimeout(handle: number | undefined): void;
  };

  /** Produces the content when the panel opens. A failure shows an error state and keeps the last good content. */
  declare contentProvider:
    (() => string | Node | Promise<string | Node>) | undefined;

  declare private partsReady: boolean;

  declare private providing: boolean;

  /** Text size multiplier in the range 0.75–2. */
  declare fontScale: number;

  declare private empty: boolean;

  /** Accessible trigger label. */
  declare label: string;

  /** Visible title. Falls back to label and then Details. */
  declare header: string;

  /** Optional supporting line beneath the title. */
  declare subtitle: string;

  /** Built-in decorative indicator. */
  declare icon: 'plus' | 'chevron' | 'none';

  /** Logical placement of the disclosure indicator. */
  declare iconPosition: 'start' | 'end';

  /** Plain-text expanded indicator. The open-icon slot takes precedence. */
  declare openIcon: string;

  /** Plain-text collapsed indicator. The close-icon slot takes precedence. */
  declare closeIcon: string;

  /** Plain-text loading indicator. The loading-icon slot takes precedence. */
  declare loadingIcon: string;

  /** Explanation shown while trigger activation is disabled. */
  declare disabledReason: string;

  /** Plain-text status or count shown in a badge. */
  declare status: string;

  /** Keep the header in view within its nearest scrolling ancestor. */
  declare stickyHeader: boolean;

  /** Header offset from logical block-start in CSS pixels. */
  declare stickyOffset: number;

  /** Heading level from 1 through 6. Use 0 to omit heading semantics. */
  declare headingLevel: number;

  /** Whether the header surface or only the disclosure indicator toggles. */
  declare triggerArea: 'header' | 'icon';

  /** Completion from 0 through 100. Omit to hide the native progress bar. */
  declare progress: number | undefined;

  /** Accessible name for the progress indicator. */
  declare progressLabel: string;

  /** Show full header text and hints when no tooltip text is specified. */
  declare headerTooltip: boolean;

  /** Delay before opening the header tooltip, in milliseconds. */
  declare tooltipDelay: number;

  /** Optional tooltip hint, also available to assistive technology. */
  declare hint: string;

  /** Activate additionally on mouse hover when set to hover. */
  declare trigger: 'click' | 'hover';

  declare enterDelay: number;

  declare leaveDelay: number;

  declare openOnFocus: boolean;

  declare openOnHash: boolean;

  declare closeOnOutside: boolean;

  /** Recalculate the endpoint if content changes during height animation. */
  declare autoHeight: boolean;

  /** `off | brief | verbose`: how much of each change is announced. */
  declare announceLevel: 'off' | 'brief' | 'verbose';

  /** Expose the text form of the panel: `none | visible | assistive`. */
  declare textAlternative: 'none' | 'visible' | 'assistive';

  /** `auto` follows the system preference; `reduce` and `full` override it. */
  declare motion: 'auto' | 'reduce' | 'full';

  /** Guarantee a 44px minimum trigger size. */
  declare touchTargets: boolean;

  /** Add the key map to the trigger description. */
  declare keyHelp: boolean;

  /** Details shown on hover and focus. */
  declare tooltip: string;

  /** Show the tooltip when the trigger gains keyboard focus. */
  declare showOnFocus: boolean;

  /** 1-based position in a set (0 = none); exposes aria-posinset on the host. */
  declare itemPosition: number;

  declare itemCount: number;

  /** Accessible name from the aria-label attribute. */
  declare accessibleLabel: string;

  /** Id of an element, in the same tree as the host, that names the trigger. */
  declare labelledby: string;

  /** Language and formats of this element; defaults to the page language. */
  declare locale: string;

  /** Locale of numbers and dates when it differs from the language. */
  declare formatLocale: string;

  /** Digits to display, such as `arab`; data stays a plain number. */
  declare numberingSystem: string;

  /** Number shown next to the label. */
  declare amount: number | undefined;

  declare currency: string;

  declare unit: string;

  /** Converts known units to `metric` or `imperial`. */
  declare unitSystem: string;

  /** Timestamp or ISO date shown next to the label. */
  declare date: string | number;

  declare relativeDate: boolean;

  declare calendar: string;

  declare timeZone: string;

  declare bidi: 'auto' | 'ltr' | 'rtl';

  declare isolate: boolean;

  declare maxLabelLength: number;

  declare abbreviate: boolean;

  declare pseudoLocale: 'off' | 'expand' | 'mirror' | 'full';

  declare writingMode:
    | 'horizontal-tb'
    | 'vertical-rl'
    | 'vertical-lr'
    | 'sideways-rl'
    | 'sideways-lr';

  declare lineHeight: number;

  /** Intl.NumberFormat options of the amount. */
  declare numberFormat: Record<string, string | number | boolean>;

  /** Intl.DateTimeFormat options of the date. */
  declare dateFormat: Record<string, string | number | boolean>;

  /** Intl.Collator options of sortLabels(). */
  declare collator: Record<string, string | number | boolean>;

  /** Message catalogs by language, such as `{ es: { collapseDetails: '…' } }`. */
  declare messages: Record<string, Record<string, unknown>>;

  declare private liveText: string;

  declare private tooltipVisible: boolean;

  declare private revealed: boolean;

  declare private mounted: boolean;

  private source: WarCollapseSource = 'property';

  private running?: Animation;

  private hoverTimer?: number;

  private stopMotionWatch?: () => void;

  private transition?: Promise<boolean>;

  private beforeHeight = 0;

  private outsidePointer?: number;

  private readonly catalog = new Messages();

  private readonly i18n = new CollapseText(this, this.catalog, () => ({
    numberingSystem: this.numberingSystem,
    pseudo: this.pseudoLocale,
  }));

  private langOwned = false;

  private seenLocale?: { locale: string; direction: 'ltr' | 'rtl' };

  private pending = new Map<string, string>();

  private flushTimer?: number;

  private tooltipTimers: Partial<Record<'hover' | 'tooltip', number>> = {};

  private tooltipDismissed = false;

  private tooltipOpenTimer?: number;

  private positioned = false;

  private warned = false;

  private baseline?: ChangeSnapshot;

  private summary = '';

  private textObserver?: MutationObserver;

  private readonly meter = new FrameMeter();

  private diagRenders = 0;

  private diagWarnings: string[] = [];

  private readonly log: { name: string; detail: unknown; at: number }[] = [];

  private logCount = 0;

  private provided?: HTMLElement;

  private providedFailure?: unknown;

  private providedLoaded = false;

  private providedAttempt = 0;

  private readonly exporter = new LazyFeature(
    () => import('./export-state.js'),
    (state) => {
      this.featureState = state;
      this.setAttribute('feature-state', state);
      this.emit('feature-state', { feature: 'export', state });
    },
  );

  /** State of the lazily loaded export feature. */
  featureState: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';

  private scopeObservers: MutationObserver[] = [];

  private brandSheet?: CSSStyleSheet;

  private brandStyle?: HTMLStyleElement;

  private tipState = { hover: false, tooltip: false, focus: false };

  /** Maximum content-region height in pixels. */
  declare maxHeight: number | undefined;

  /** Optional local-storage key for open state. */
  declare persistKey: string | undefined;

  /** History strategy for deep links opened by the user or an application. */
  declare hashSync: 'push' | 'replace' | undefined;

  /** Animate a horizontal sidebar or a vertical disclosure. */
  declare orientation: 'vertical' | 'horizontal';

  /** Minimum width of the collapsed handle in horizontal mode. */
  declare collapsedSize: number | undefined;

  /** Number of lines visible in the collapsed preview. */
  declare lines: number | undefined;

  /** Hide the trigger when a preview has no clipped content. */
  declare autoToggle: boolean;

  /** Include content from closed panels in browser printing. */
  declare printExpand: boolean;

  /** Host-reported count of invalid form fields in this panel. */
  declare validation: number | undefined;

  declare private overflows: boolean;

  private stopPreview?: () => void;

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
    this.clock = systemClock;
    this.contentProvider = undefined;
    this.partsReady = false;
    this.providing = false;
    this.fontScale = 1;
    this.empty = true;
    this.label = '';
    this.header = '';
    this.subtitle = '';
    this.icon = 'plus';
    this.iconPosition = 'end';
    this.openIcon = '';
    this.closeIcon = '';
    this.loadingIcon = '';
    this.disabledReason = '';
    this.status = '';
    this.stickyHeader = false;
    this.stickyOffset = 0;
    this.headingLevel = 3;
    this.triggerArea = 'header';
    this.progressLabel = '';
    this.headerTooltip = false;
    this.tooltipDelay = 300;
    this.hint = '';
    this.trigger = 'click';
    this.enterDelay = 100;
    this.leaveDelay = 150;
    this.openOnFocus = false;
    this.openOnHash = false;
    this.closeOnOutside = false;
    this.autoHeight = true;
    this.announceLevel = 'brief';
    this.textAlternative = 'none';
    this.motion = 'auto';
    this.touchTargets = false;
    this.keyHelp = false;
    this.tooltip = '';
    this.showOnFocus = true;
    this.accessibleLabel = '';
    this.itemPosition = 0;
    this.itemCount = 0;
    this.labelledby = '';
    this.locale = '';
    this.formatLocale = '';
    this.numberingSystem = '';
    this.currency = '';
    this.unit = '';
    this.unitSystem = '';
    this.date = '';
    this.relativeDate = false;
    this.calendar = '';
    this.timeZone = '';
    this.bidi = 'auto';
    this.isolate = true;
    this.maxLabelLength = 0;
    this.abbreviate = false;
    this.pseudoLocale = 'off';
    this.writingMode = 'horizontal-tb';
    this.lineHeight = 0;
    this.numberFormat = {};
    this.dateFormat = {};
    this.collator = {};
    this.messages = {};
    this.liveText = '';
    this.tooltipVisible = false;
    this.revealed = false;
    this.mounted = false;
    this.orientation = 'vertical';
    this.autoToggle = false;
    this.printExpand = false;
    this.overflows = true;
  }

  /** Every key the component handles, for help screens. */
  static readonly keymap: readonly WarCollapseKey[] = KEYMAP;

  /** Native trigger, useful to host keyboard and focus adapters. */
  get triggerButton(): HTMLButtonElement | null { return triggerButton(getCollapseHost(this)); }

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    this.addEventListener('pointerenter', this.onPointerEnter);
    this.addEventListener('pointerleave', this.onPointerLeave);
    this.addEventListener('focusin', this.onFocus);
    this.addEventListener('keydown', this.onKeydown);
    const Observer = view?.MutationObserver;
    if (Observer) {
      this.textObserver = new Observer(() => {
        if (this.textAlternative !== 'none') this.requestUpdate();
      });
      this.textObserver.observe(this, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }
    view?.addEventListener('hashchange', this.onHash);
    this.syncScopedTheme();
    this.disposables.add(() => this.unwatchScopes());
    this.observeContainer();
    if (this.lazyParts && !this.partsReady) {
      const stop = observeVisible(this, () => {
        this.partsReady = true;
      });
      this.disposables.add(stop);
    }
    this.ownerDocument.addEventListener('invalid', this.onInvalid, true);
    this.ownerDocument.addEventListener('pointerdown', this.onPointerDown);
    this.ownerDocument.addEventListener('pointerup', this.onPointerUp);
    this.disposables.add(() => {
      this.removeEventListener('pointerenter', this.onPointerEnter);
      this.removeEventListener('pointerleave', this.onPointerLeave);
      this.removeEventListener('focusin', this.onFocus);
      this.removeEventListener('keydown', this.onKeydown);
      this.textObserver?.disconnect();
      this.clock.clearTimeout(this.flushTimer);
      this.clock.clearTimeout(this.tooltipTimers.hover);
      this.clock.clearTimeout(this.tooltipTimers.tooltip);
      this.pending.clear();
      view?.removeEventListener('hashchange', this.onHash);
      this.stopPreview?.();
      this.ownerDocument.removeEventListener('invalid', this.onInvalid, true);
      this.ownerDocument.removeEventListener('pointerdown', this.onPointerDown);
      this.ownerDocument.removeEventListener('pointerup', this.onPointerUp);
      this.clock.clearTimeout(this.hoverTimer);
      this.clock.clearTimeout(this.tooltipOpenTimer);
      this.tooltipOpenTimer = undefined;
      this.tipState = { hover: false, tooltip: false, focus: false };
      this.tooltipDismissed = false;
      this.tooltipVisible = false;
      this.outsidePointer = undefined;
      this.stopMotionWatch?.();
      this.running?.cancel();
      this.running = undefined;
      this.revealed = this.open === true;
    });
    this.updateEmptyState();
    const EmptyObserver = view?.MutationObserver;
    if (EmptyObserver) {
      const observer = new EmptyObserver(this.updateEmptyState);
      observer.observe(this, {
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['slot'],
        subtree: true,
      });
      this.disposables.add(() => observer.disconnect());
    }
    queueMicrotask(this.onHash);
  }

  /** Move focus to the trigger, the one stop of the disclosure. */
  override focus(options?: FocusOptions): void {
    const trigger = this.triggerButton;
    if (trigger) trigger.focus(options);
    else super.focus(options);
  }

  /** Name, state and position of the disclosure. */
  getItemState(): WarCollapseItemState { return getItemState(getCollapseHost(this)); }

  /** Pointer-only actions that are enabled, with the key that does the same. */
  get keyboardAlternatives(): readonly WarCollapseAlternative[] { return keyboardAlternatives(getCollapseHost(this)); }

  /** Writing direction in use: pseudo mirror, `dir`, the page or the language. */
  get direction(): 'ltr' | 'rtl' { return direction(getCollapseHost(this)); }

  /** Replace or add messages for a language; returns the invalid keys with their problems. */
  setMessages(locale: string, catalog: Readonly<Record<string, unknown>>,): Record<string, string[]> { return setMessages(getCollapseHost(this), locale, catalog); }

  /** Format a message template (plain, plural or select) in the current language. */
  formatMessage(key: string, values?: Record<string, string | number>): string { return formatMessage(getCollapseHost(this), key, values); }

  /** Plural category (`one`, `few`, …) of a count in the current language. */
  pluralCategory(count: number): Intl.LDMLPluralRule { return pluralCategory(getCollapseHost(this), count); }

  /** Sort labels by the locale's rules; empty or missing labels go last. */
  sortLabels(labels: readonly (string | null | undefined)[]): string[] { return sortLabels(getCollapseHost(this), labels); }

  /** The last summary produced by describeChanges(). */
  get changeSummary(): string { return changeSummary(getCollapseHost(this)); }

  /** The panel as text: name, state, position and content. */
  describe(): string { return describe(getCollapseHost(this)); }

  /** Summarise what changed since the previous call and announce it. */
  describeChanges(): string { return describeChanges(getCollapseHost(this)); }

  /** Queue a message for the single polite live region; bursts are grouped. */
  announce(message: string, key = message): void { announce(getCollapseHost(this), message, key); }

  private readonly flush = (): void => flush(getCollapseHost(this));

  private get numberLocale(): string { return numberLocale(getCollapseHost(this)); }

  /** Formatted amount and date; `long` gives the spoken form. */
  private metaText(long: boolean): string { return metaText(getCollapseHost(this), long); }

  private get headerTitle(): string { return headerTitle(getCollapseHost(this)); }

  /** Shorten the visible title while retaining the full accessible name. */
  private shortenTitle(title: string): string { return shortenTitle(getCollapseHost(this), title); }

  private renderName(shownTitle: string, title: string) { return renderName(getCollapseHost(this), shownTitle, title); }

  private get contentText(): string { return contentText(getCollapseHost(this)); }

  private get triggerName(): string { return triggerName(getCollapseHost(this)); }

  private get displayName(): string { return displayName(getCollapseHost(this)); }

  private get stateText(): string { return stateText(getCollapseHost(this)); }

  private get summaryText(): string { return summaryText(getCollapseHost(this)); }

  private snapshot(): ChangeSnapshot { return snapshot(getCollapseHost(this)); }

  /** Request a change. Resolve true once the committed change finishes. */
  toggle(open = this.open !== true): Promise<boolean> { return toggle(getCollapseHost(this), open); }

  /** Timing of recent updates against the frame budget. */
  get perf(): WarCollapseFrameReport { return perf(getCollapseHost(this)); }

  protected override performUpdate(): void {
    const started = performance.now();
    super.performUpdate();
    const took = performance.now() - started;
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
  diagnostics(): WarCollapseDiagnostics { return diagnostics(getCollapseHost(this)); }

  /** Complete snapshot of the public state, for tests and diagnostics. */
  getState(): Readonly<Record<string, unknown>> { return getState(getCollapseHost(this)); }

  /** Recent events, newest last. Recorded only while `testHooks` is on. */
  get eventLog(): readonly { name: string; detail: unknown; at: number }[] { return eventLog(getCollapseHost(this)); }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    this.logCount += 1;
    if (this.testHooks) logEvent(this.log, name, detail, this.logCount, 'name');
    return super.emit(name, detail, options);
  }

  /** Release everything now and remove the element. Safe to call twice. */
  destroy(): void { destroy(getCollapseHost(this)); }

  /** Last content error, if the provider failed. */
  get error(): Error | undefined { return error(getCollapseHost(this)); }

  /** `error` while the last attempt failed, otherwise `none`. */
  get errorState(): 'none' | 'error' { return errorState(getCollapseHost(this)); }

  /** Try the content provider again. Resolves true when it succeeded. */
  async retry(): Promise<boolean> { return retry(getCollapseHost(this)); }

  private async loadProvided(): Promise<boolean> { return loadProvided(getCollapseHost(this)); }

  private showProvidedError(): void { showProvidedError(getCollapseHost(this)); }

  private removeProvidedError(): void { removeProvidedError(getCollapseHost(this)); }

  /** Export the panel state as text. The feature loads on first use and falls back to plain JSON if loading fails. */
  async exportState(format: 'json' | 'csv' = 'json'): Promise<string> { return exportState(getCollapseHost(this), format); }

  private observeContainer(): void { observeContainer(getCollapseHost(this)); }

  /** Open the panel. Resolves true once the committed change finishes, false when refused. Safe before mount. */
  show(): Promise<boolean> { return show(getCollapseHost(this)); }

  /** Close the panel. Resolves true once the committed change finishes, false when refused. Safe before mount. */
  hide(): Promise<boolean> { return hide(getCollapseHost(this)); }

  /** Theme tokens generated from a few brand values; see `createTheme()`. */
  static createTheme(input: WarCollapseBrandInput): WarCollapseBrandTheme {
    return createTheme(input);
  }

  /** Every token with its default, as plain text for design tools. */
  static exportTokens(): string {
    return exportCollapseTokens();
  }

  /** Every token, including the values generated from `brand`, as plain text. */
  exportTokens(): string { return exportTokens(getCollapseHost(this)); }

  /** Theme currently followed from the nearest `data-theme` region, if any. */
  get scopedTheme(): string | undefined { return scopedTheme(getCollapseHost(this)); }

  private unwatchScopes(): void { unwatchScopes(getCollapseHost(this)); }

  private syncScopedTheme(): void { syncScopedTheme(getCollapseHost(this)); }

  private applyBrand(): void { applyBrand(getCollapseHost(this)); }

  /** Restore the starting state. */
  reset(): Promise<boolean> { return reset(getCollapseHost(this)); }

  private async request(
    open: boolean,
    source: WarCollapseSource,
  ): Promise<boolean> {
    const previous = this.open === true;
    if (
      this.disabled === true ||
      typeof open !== 'boolean' ||
      open === previous
    )
      return false;
    const detail: WarCollapseToggleDetail = { open, previous, source };
    if (!this.emit('before-toggle', detail, { cancelable: true })) return false;
    if (collapseGroupRequests.get(this)?.(detail) === false) return false;
    this.source = source;
    if (this.controlled === true) {
      this.emit('toggle-request', detail);
      if (this.open !== open) {
        this.source = 'property';
        return false;
      }
    } else {
      this.open = open;
    }
    if (!this.isConnected) return true;
    await this.updateComplete;
    return this.open === open && ((await this.transition) ?? true);
  }

  private readonly onKeydown = (event: KeyboardEvent): void => onKeydown(getCollapseHost(this), event);

  private get usesHeaderTooltip(): boolean { return usesHeaderTooltip(getCollapseHost(this)); }

  private syncTooltip(): void { syncTooltip(getCollapseHost(this)); }

  private tipEnter(part: 'hover' | 'tooltip', event?: PointerEvent): void { tipEnter(getCollapseHost(this), part, event); }

  private tipLeave(part: 'hover' | 'tooltip'): void { tipLeave(getCollapseHost(this), part); }

  private readonly onTriggerFocus = (): void => onTriggerFocus(getCollapseHost(this));

  private readonly onTriggerBlur = (): void => onTriggerBlur(getCollapseHost(this));

  private syncItem(): void { syncItem(getCollapseHost(this)); }

  private readonly onTrigger = (): void => onTrigger(getCollapseHost(this));

  private readonly onHeaderClick = (event: MouseEvent): void => onHeaderClick(getCollapseHost(this), event);

  private readonly onPointerEnter = (event: PointerEvent): void => onPointerEnter(getCollapseHost(this), event);

  private readonly onPointerLeave = (event: PointerEvent): void => onPointerLeave(getCollapseHost(this), event);

  private readonly onFocus = (event: FocusEvent): void => onFocus(getCollapseHost(this), event);

  private readonly onHash = (): void => onHash(getCollapseHost(this));

  private readonly onPointerDown = (event: PointerEvent): void => onPointerDown(getCollapseHost(this), event);

  private readonly onPointerUp = (event: PointerEvent): void => onPointerUp(getCollapseHost(this), event);

  private get storageKey(): string { return storageKey(getCollapseHost(this)); }

  private loadOpen(): boolean | undefined { return loadOpen(getCollapseHost(this)); }

  private saveOpen(): void { saveOpen(getCollapseHost(this)); }

  private syncHash(detail: WarCollapseToggleDetail): void { syncHash(getCollapseHost(this), detail); }

  private readonly onInvalid = (event: Event): void => {
    if (
      !(event.target instanceof HTMLElement) ||
      event.target.closest('war-collapse') !== this
    )
      return;
    const field = event.target;
    if (!(
      field instanceof HTMLInputElement ||
      field instanceof HTMLSelectElement ||
      field instanceof HTMLTextAreaElement
    ))
      return;
    const first = Array.from(field.form?.elements ?? []).find(
      (control) =>
        (control instanceof HTMLInputElement ||
          control instanceof HTMLSelectElement ||
          control instanceof HTMLTextAreaElement) &&
        control.willValidate &&
        !control.validity.valid,
    );
    if (first !== field) return;
    void this.request(true, 'property').then((opened) => {
      if (opened && field.isConnected) field.focus();
    });
  };

  private get previewLines(): number { return previewLines(getCollapseHost(this)); }

  private get preview(): boolean { return preview(getCollapseHost(this)); }

  private updatePreview(): void { updatePreview(getCollapseHost(this)); }

  private observePreview(): void { observePreview(getCollapseHost(this)); }

  private measure(element: HTMLElement | null): number { return measure(getCollapseHost(this), element); }

  private get animationDuration(): number { return animationDuration(getCollapseHost(this)); }

  protected override willUpdate(changed: PropertyValues<this>): void { willUpdate(getCollapseHost(this), changed); }

  /** `locale` is the language of this element: it sets lang and refreshes at once. */
  private syncLang(): void { syncLang(getCollapseHost(this)); }

  private reportLocale(): void { reportLocale(getCollapseHost(this)); }

  protected override firstUpdated(): void { firstUpdated(getCollapseHost(this)); }

  protected override updated(changed: PropertyValues<this>): void { updated(getCollapseHost(this), changed); }

  private announceState(open: boolean): void { announceState(getCollapseHost(this), open); }

  private async runMotion(detail: WarCollapseToggleDetail): Promise<boolean> { return runMotion(getCollapseHost(this), detail); }

  private keyframes(from: number, to: number, open: boolean): Keyframe[] { return keyframes(getCollapseHost(this), from, to, open); }

  private renderIcon() { return renderIcon(getCollapseHost(this)); }

  private readonly updateEmptyState = (): void => updateEmptyState(getCollapseHost(this));

  protected override render() { return render(getCollapseHost(this)); }
}

defineWarElement('collapse', WarCollapse);

declare global {
  interface HTMLElementTagNameMap {
    'war-collapse': WarCollapse;
  }
  interface HTMLElementEventMap {
    'war-before-toggle': CustomEvent<WarCollapseToggleDetail>;
    'war-toggle-request': CustomEvent<WarCollapseToggleDetail>;
    'war-toggle': CustomEvent<WarCollapseToggleDetail>;
    'war-key': CustomEvent<{ key: string; action: string }>;
    'war-change-summary': CustomEvent<{ summary: string }>;
    'war-navigate': CustomEvent<{ key: string; move: 'previous' | 'next' }>;
    'war-locale-change': CustomEvent<{
      locale: string;
      previous: string;
      direction: 'ltr' | 'rtl';
    }>;
    'war-collapse-change': CustomEvent<
      WarCollapseToggleDetail & { id: string }
    >;
    'war-collapse-interaction': CustomEvent<
      Pick<WarCollapseToggleDetail, 'open' | 'source'>
    >;
    'war-collapse-error': CustomEvent<{
      error: unknown;
      attempt: number;
      message: string;
    }>;
    'war-resize': CustomEvent<{
      width: number;
      height: number;
      compact: boolean;
    }>;
    'war-feature-state': CustomEvent<{
      feature: string;
      state: WarCollapseFeatureState;
    }>;
  }
}
