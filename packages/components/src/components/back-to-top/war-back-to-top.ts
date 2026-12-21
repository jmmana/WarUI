import { backToTopStylesLayout } from './back-to-top-styles-layout.js';
import { backToTopStylesTones } from './back-to-top-styles-tones.js';
import { backToTopStylesModes } from './back-to-top-styles-modes.js';
import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  Messages,
  formatMessage as intlFormatMessage,
  type Message,
  type MessageValues,
} from '@warlockcode/warui-core';
import {
  formatNumber as intlFormatNumber,
  formatRelativeTime as intlFormatRelativeTime,
} from '@warlockcode/warui-core/i18n/formatters';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { defineWarElement } from '../../base/registration.js';
import {
  WAR_APPEARANCES,
  WAR_SHAPES,
  WAR_SIZES,
  WAR_TONES,
  clamp,
  enumOr,
  toneStyles,
} from '../../base/variants.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  abbreviateLabel,
  arrowMove,
  formatMeasure,
  formatWhen,
  inheritedDirection,
  labelDirection,
  pluralCategory,
  pseudoText,
  resolvedDirection,
  resolvedLocale,
  scriptLineHeight,
  validLocale,
  BACK_TO_TOP_BIDI,
  BACK_TO_TOP_PSEUDO_LOCALES,
  BACK_TO_TOP_WRITING_MODES,
  type WarBackToTopLocaleChangeDetail,
} from './back-to-top-locale.js';
import {
  DirectionTracker,
  decide,
  thresholdPx,
  type WarBackToTopReason,
} from './appearance.js';
import {
  DEFAULT_EASING,
  adaptiveDuration,
  easingFunction,
  normalizeEasing,
  startMotion,
  type Motion,
  type MotionScroller,
  type WarBackToTopScrollStatus,
} from './scroll-motion.js';
import {
  AvoidWatcher,
  ICONS,
  MODES,
  POSITIONS,
  avoidShift,
  milestoneFor,
  parseRules,
  progressRatio,
  resolveResponsive,
  type WarBackToTopIcon,
  type WarBackToTopMode,
  type WarBackToTopPosition,
  type WarBackToTopResponsiveRule,
} from './placement.js';
import {
  BACK_TO_TOP_COLOR_SCALES,
  BACK_TO_TOP_DENSITIES,
  BACK_TO_TOP_PARTS,
  BACK_TO_TOP_STATES,
  BACK_TO_TOP_THEMES,
  backToTopTokenDefaults,
  createWarBackToTopTheme,
  exportWarBackToTopTokens,
  type WarBackToTopBrand,
  type WarBackToTopBrandTheme,
} from './theming.js';
import {
  BACK_TO_TOP_EVENT_LOG_LIMIT,
  BACK_TO_TOP_RESIZE_MODES,
  BACK_TO_TOP_SAMPLING_METHODS,
  BackToTopRingLog,
  DEFAULT_BACK_TO_TOP_RENDER_BUDGET_MS,
  WAR_BACK_TO_TOP_REFERENCE_STATES,
  isInvalidBackToTopValue,
  observeBackToTopSize,
  observeBackToTopVisibility,
  sharedBackToTopObserverStats,
  summariseBackToTopCount,
  systemBackToTopClock,
  warBackToTopTestHooks,
  windowBackToTopSections,
  type WarBackToTopClock,
  type WarBackToTopCountSummary,
  type WarBackToTopDiagnostics,
  type WarBackToTopErrorDetail,
  type WarBackToTopErrorState,
  type WarBackToTopFeature,
  type WarBackToTopFeatureState,
  type WarBackToTopHealth,
  type WarBackToTopLogEntry,
  type WarBackToTopPerf,
  type WarBackToTopReferenceState,
  type WarBackToTopSnapshot,
  type WarBackToTopTestPart,
  type WarBackToTopWindowResult,
} from './back-to-top-reliability.js';
import { en as backToTopEnglish } from '@warlockcode/warui-core/i18n/messages/back-to-top';
import { registerMessages } from '../../base/messages.js';
import { measureUpdate } from '../../base/reliability-kit.js';
import { TRANSITIONS, FOOTER_BEHAVIORS, VIEWPORT_MODES, SCROLL_BEHAVIORS, DIRECTIONS, HASH_MODES, HASH_HISTORIES, RESTORE_MODES, DYNAMIC_HEIGHTS, MOTIONS, ANNOUNCE_LEVELS, JUMP_KEYS, FOLLOW_DURATION_MS, enabledAttribute } from './back-to-top-constants.js';
import { type WarBackToTopTransition, type WarBackToTopFooterBehavior, type WarBackToTopViewportMode, type WarBackToTopScrollBehavior, type WarBackToTopDirection, type WarBackToTopHashMode, type WarBackToTopHashHistory, type WarBackToTopRestoreMode, type WarBackToTopDynamicHeight, type WarBackToTopVisibilityDetail, type WarBackToTopScrollDetail, type WarBackToTopScrollResult, type WarBackToTopInteractionDetail, type WarBackToTopSectionDetail, type Metrics } from './back-to-top-types.js';
import { BackToTopBaseRender } from './back-to-top-base-render.js';

registerMessages('back-to-top', 'en', backToTopEnglish);


export type {
  WarBackToTopIcon,
  WarBackToTopMode,
  WarBackToTopPosition,
  WarBackToTopReason,
  WarBackToTopResponsiveRule,
  WarBackToTopScrollStatus,
};

/**
 * Button that appears after scrolling and returns the reader to the top.
 * @tag war-back-to-top
 * @attr {string} container - CSS selector of the scroll container to track (default: the window). An unresolved selector keeps the button hidden (reason `container`).
 * @attr {string} threshold - Distance before the button shows: `300`/`300px` or a share of the scrollable distance such as `40%` (default 300px; invalid values fall back to 300px).
 * @attr {boolean} show-on-up - Only show while scrolling up past the threshold.
 * @attr {number} up-tolerance-px - Movement in pixels needed to change direction for `show-on-up` (default 8).
 * @attr {number} delay-ms - Wait this many milliseconds after scrolling stops before showing (default 0, max 10000). Hiding is immediate.
 * @attr {WarBackToTopTransition} transition - `fade | slide | scale | none` (default `fade`); reduced motion makes it instant.
 * @attr {boolean} visible - Manual override of the scroll rules: `visible` or `visible="true"` shows, `visible="false"` hides. Remove the attribute to follow the scroll again. Events still fire.
 * @attr {number} min-page-ratio - Never show when the scrollable height is below this multiple of the viewport height (default 0 = off).
 * @attr {string} avoid-footer - CSS selector of a footer the button must not cover.
 * @attr {number} footer-offset-px - Gap in pixels kept between the button and the footer (default 16).
 * @attr {WarBackToTopFooterBehavior} footer-behavior - `lift | hide` near the footer (default `lift`).
 * @attr {string} show-in - CSS selector list; the button only shows while one matching section is in view.
 * @attr {boolean} show-on-jump - Show after End or Page Down even below the threshold.
 * @attr {WarBackToTopViewportMode} viewport-mode - Viewport height used for percentages and the page ratio: `layout` (default), `visual` (visual viewport) or `stable` (largest height seen, so collapsing mobile address bars do not move anything).
 * @attr {WarBackToTopScrollBehavior} scroll-behavior - `smooth | auto` (default `smooth`); reduced motion always scrolls instantly.
 * @attr {number} duration-ms - Length of the scroll animation in milliseconds (0-10000). The default 0 hands the motion to the browser (`scroll-behavior`); any value above 0 runs the animation shaped by `easing`. Ignored under reduced motion.
 * @attr {string} easing - `linear | ease-in | ease-out | ease-in-out` (default) or `cubic-bezier(x1, y1, x2, y2)` with x values in 0-1. Invalid values use the default. Applies when the animation runs (`duration-ms`, `adaptive-duration` or `dynamic-height="follow"`).
 * @attr {boolean} adaptive-duration - Duration = distance / `speed-px-per-ms`, limited to `min-duration-ms`-`max-duration-ms`; replaces `duration-ms`.
 * @attr {number} speed-px-per-ms - Pixels travelled per millisecond for `adaptive-duration` (default 2).
 * @attr {number} min-duration-ms - Shortest adaptive duration (default 200).
 * @attr {number} max-duration-ms - Longest adaptive duration (default 1000).
 * @attr {boolean} interruptible - A wheel, touch or scroll key stops the animation (default true; `interruptible="false"` disables it). The result is reported as `interrupted` in `war-scroll-end`.
 * @attr {string} target - CSS selector of an element to scroll to instead of the start of the page (direction `up` only). A missing or hidden target scrolls nothing (status `unavailable`).
 * @attr {number} offset-px - Gap kept above the `target`, such as a sticky header height (default 0).
 * @attr {string} focus-target - CSS selector of the element that receives focus after the button is activated. Missing or hidden targets fall back to the scrolled region. Programmatic scrolling never moves focus.
 * @attr {WarBackToTopHashMode} hash-mode - After a completed button scroll: `keep` (default), `clear` the URL hash, or `set` it to the id of `target`.
 * @attr {WarBackToTopHashHistory} hash-history - `replace` (default) or `push` a history entry when the hash changes. Uses the History API, so routers keep their state.
 * @attr {boolean} scroll-ancestors - Also scroll every scrolled ancestor of the container (innermost first, the window last) to the top. Ignored with `target`.
 * @attr {WarBackToTopRestoreMode} restore-scroll - `auto` (default): back/forward navigation (`popstate`, `pageshow`) stops a running animation and re-reads the position the browser restored. `off` ignores it. The component never changes `history.scrollRestoration`.
 * @attr {WarBackToTopDirection} scroll-direction - `up` (default) or `down`: a mirrored button that shows past the threshold measured from the bottom and scrolls to the end. Shares every other setting.
 * @attr {WarBackToTopDynamicHeight} dynamic-height - `fixed` (default): the distance is measured when the scroll starts. `follow`: the end of growing content is re-measured every frame; the animation still ends after its duration.
 * @attr {string} label - Accessible name (default: localized "Back to top").
 * @attr {WarTone} tone - Semantic colour role. Invalid values are ignored.
 * @attr {WarAppearance} appearance - `filled | outlined | soft`. Invalid values are ignored.
 * @attr {WarSize} size - `xs | sm | md | lg | xl` (default `md`).
 * @attr {WarShape} shape - `circle | rounded | square | pill` (default `circle`).
 * @attr {WarBackToTopPosition} position - Where the fixed button sits: `bottom-end` (default), `bottom-start`, `top-end`, `top-start`, centred `bottom` or `top`, or vertically centred `start` or `end`. Logical, so it mirrors in RTL. Invalid values use the default.
 * @attr {number} offset - Distance in pixels from the viewport edges (0-1000). Without it `--war-back-to-top-offset` applies.
 * @attr {string} avoid - CSS selector list of fixed elements (chat widgets, cookie bars, bottom navigation) the button must not cover. It moves clear of them and follows them when they appear, resize or move. Ignored for centred `start`/`end` and in inline mode.
 * @attr {WarBackToTopMode} mode - `fixed` (default, pinned to the viewport) or `inline` (in the normal flow, for example inside a footer). Hidden when printed.
 * @attr {WarBackToTopIcon} icon - `arrow` (default), `chevron` or `none`. `none` without a visible label falls back to the arrow so the button is never empty.
 * @attr {boolean} show-label - Shows the `label` text next to the icon. Long labels are truncated with an ellipsis (`--war-back-to-top-label-max`).
 * @attr {boolean} expand-on-hover - Compact icon that expands to icon plus label on hover or keyboard focus. Devices without hover keep the compact form.
 * @attr {boolean} progress - Draws a ring around the button showing the scroll progress (0 on pages that do not scroll).
 * @attr {boolean} show-percent - Shows the rounded percentage read inside the button (replaces the icon) and announces 25, 50, 75 and 100 percent politely while the button is shown.
 * @attr {boolean} announce-milestones - Set `announce-milestones="false"` to keep `show-percent` silent for screen readers.
 * @attr {boolean} safe-area - Keeps the button clear of device safe areas (notches, home bar). `safe-area="false"` turns it off (default on).
 * @attr {number} z-index - Stacking order (integer). Without it `--war-back-to-top-z-index` applies. A transformed ancestor creates its own stacking context; use `mode="inline"` or move the button out of it.
 * @attr {number} elevation - Shadow depth from 0 (none, default) to 5.
 * @attr {string} responsive - JSON array of rules `{minWidth?, maxWidth?, size?, position?, hidden?}` in CSS pixels; every matching rule applies in order. Hidden by a rule gives reason `responsive`; the `visible` override still wins.
 * @attr {string} data-state - Read-only `shown | hidden`, maintained by the component.
 * @attr {string} data-visual-state - Read-only `shown | hidden | hovered | focused | disabled | loading | empty` styling state.
 * @attr {string} tooltip - Optional localized hint shown on hover or focus.
 * @attr {number} tooltip-delay-ms - Delay before the hint appears (0-5000, default 500).
 * @attr {number} badge - Count of new items to announce and display (0-9999).
 * @attr {string} badge-target - Selector scrolled into view when the badge is activated.
 * @attr {string} sections - Selector for headings/sections exposed by next/previous controls.
 * @attr {boolean} confirm - Ask before scrolling to the selected end.
 * @attr {string} confirm-message - Confirmation text; defaults to the localized prompt.
 * @attr {boolean} disabled - Disables all user interactions.
 * @attr {boolean} loading - Shows a busy state and disables interaction.
 * @attr {boolean} reset-on-route - Return to the top after a host route-change event.
 * @attr {string} shortcut - Keyboard shortcut such as `Alt+Home`; ignored in editable fields.
 * @attr {boolean} print-hidden - Hide in print output (default true).
 * @attr {string} text-alternative - Optional full textual description linked to the native button.
 * @attr {'off' | 'polite' | 'assertive'} announce-level - Live-region verbosity: `off`, `polite` (default) or `assertive`.
 * @attr {boolean} show-on-focus - Reveal tooltip text on keyboard focus (default true).
 * @attr {'auto' | 'reduce' | 'full'} motion - `auto` follows system preferences, `reduce` disables motion, `full` opts into motion.
 * @attr {boolean} touch-targets - Keep the button target at least 44 CSS pixels (default true).

 * @attr {WarBackToTopTheme} theme - `light | dark | auto | high-contrast`; auto follows the page/system colour scheme.
 * @attr {WarBackToTopDensity} density - `compact | comfortable | spacious`; defaults to comfortable.
 * @attr {WarBackToTopColorScale} color-scale - Named color palette, with accessible by default.
 * @attr {string} nonce - CSP nonce applied to any instance style element.
 * @attr {number} render-budget - Frame budget in milliseconds used by `perf` (default 16).
 * @attr {number} max-points - Maximum exact count or section items before summarising (0 = unlimited).
 * @attr {'cap' | 'compact' | 'round' | 'window'} sampling - Summarisation method above `max-points` (default `cap`).
 * @attr {number} window-offset - Start index used when windowing large section lists (default 0).
 * @attr {boolean} animated - Enables transitions and scroll animations (default true; `animated="false"` disables them).
 * @attr {boolean} lazy-parts - Defers secondary visual parts until the button intersects the viewport.
 * @attr {boolean} lazy - Loads registered features on first `loadFeature()` call (default true; `lazy="false"` loads immediately).
 * @attr {string} empty-message - Custom message shown when the component is in the empty state.
 * @attr {boolean} invalid - Marks the component as having invalid data and shows guidance.
 * @attr {string} invalid-message - Custom guidance text shown in the invalid state.
 * @attr {boolean} partial - Marks the component as displaying partial data.
 * @attr {'none' | 'observe' | 'adapt'} resize-mode - Container resize observation mode (default `none`).
 * @attr {number} min-size - Container width threshold in pixels below which `resize-mode="adapt"` switches to compact layout.
 * @attr {string} fixed-locale - Deterministic BCP 47 locale override for repeatable formatting in tests.
 * @attr {boolean} diagnostics-enabled - Enables local-only diagnostics warnings on this instance (off by default).
 * @fires {CustomEvent<{ source: string; message: string; error: unknown; recoverable: boolean }>} war-back-to-top-error - Raised when a runtime fault is contained by the error boundary.
 * @fires {CustomEvent<{ perf: unknown; events: unknown; warnings: unknown; state: unknown; localOnly: boolean; enabled: boolean }>} war-back-to-top-diagnostics - Local-only diagnostics snapshot when requested via `diagnostics({ emit: true })`.
 * @csspart retry - Recovery action button rendered in the error state.
 * @csspart state-message - Inline status or guidance message for empty, loading, partial, invalid or error states.
 * @csspart feature-placeholder - Polite loading placeholder for a lazily loaded feature.

 * @attr {string} locale - BCP 47 locale override; otherwise the nearest `lang` and document language are used.
 * @attr {string} numbering-system - Optional Intl numbering system for formatted values.
 * @attr {string} time-zone - Optional IANA time zone used by `formatDate()`.
 * @attr {string} calendar - Optional Intl calendar used by `formatDate()`.
 * @attr {'auto' | 'ltr' | 'rtl'} bidi - Direction policy for labels; `auto` follows the resolved locale.
 * @attr {'off' | 'expand' | 'mirror' | 'full'} pseudo-locale - Test-only text expansion or mirroring.
 * @attr {'horizontal-tb' | 'vertical-rl' | 'vertical-lr' | 'sideways-rl' | 'sideways-lr'} writing-mode - Horizontal or vertical label writing mode.
 * @fires {CustomEvent<{ locale: string; previous: string; direction: 'ltr' | 'rtl' }>} war-locale-change - Locale changed without resetting scroll or focus.
 * @slot - Icon (decorative, hidden from assistive technology); default is an arrow.
 * @slot content - Optional custom content rendered inside the button.
 * @slot label - Replaces the visible button label.
 * @slot tooltip - Replaces the tooltip copy.
 * @slot empty - Optional content for a host-managed empty state.
 * @fires {CustomEvent<{ visible: boolean; reason: 'threshold' | 'top' | 'scroll-up' | 'scroll-down' | 'manual' | 'page-length' | 'footer' | 'section' | 'jump' | 'container' | 'responsive'; position: number }>} war-visibility-change - Shown or hidden; at most once per animation frame.
 * @fires {CustomEvent<{ behavior: 'smooth' | 'auto'; container: Element | null; trigger: 'user' | 'api'; direction: 'up' | 'down'; top: number; target: Element | null; durationMs: number }>} war-scroll-to-top - Cancelable, before scrolling.
 * @fires {CustomEvent<{ status: 'completed' | 'interrupted' | 'superseded' | 'removed' | 'canceled' | 'unavailable'; top: number; trigger: 'user' | 'api' }>} war-scroll-end - After a scroll started: `completed`, `interrupted`, `superseded` or `removed`.
 * @fires {CustomEvent<{ action: 'scroll' | 'badge' | 'section-next' | 'section-previous'; source: 'click' | 'shortcut'; direction: 'up' | 'down'; position: number; badgeCount: number }>} war-interaction - Host-facing interaction hook for analytics without built-in tracking.
 * @fires {CustomEvent<{ direction: 'next' | 'previous'; index: number; target: Element }>} war-section-change - A configured section was selected.
 * @fires {CustomEvent<{ count: number; target: Element }>} war-badge-activate - Badge target was activated.
 * @fires {CustomEvent<{ message: string }>} war-announce - A host-requested plain-text announcement.
 * @csspart base - Native button.
 * @csspart content - Wrapper for custom button content.
 * @csspart icon - Decorative icon wrapper.
 * @csspart label - Visible label text.
 * @csspart percent - Percentage text of `show-percent`.
 * @csspart ring - Progress ring.
 * @csspart badge - New-item count badge.
 * @csspart spinner - Busy indicator.
 * @csspart tooltip - Tooltip content.
 * @csspart section-controls - Section navigation group.
 * @csspart previous-section - Previous-section button.
 * @csspart next-section - Next-section button.
 * @csspart confirmation - Confirmation dialog.
 * @csspart confirm - Confirmation action.
 * @csspart cancel - Cancel action.
 * @csspart description - Visually hidden button description.
 * @csspart empty - Optional empty-state slot.
 * @csspart status - Visually hidden live region.
 * @cssprop --war-back-to-top-background - Custom background.
 * @cssprop --war-back-to-top-foreground - Custom foreground.
 * @cssprop --war-back-to-top-border - Custom border color.
 * @cssprop --war-back-to-top-offset - Distance from the viewport edges.
 * @cssprop --war-back-to-top-duration - Transition duration.
 * @cssprop --war-back-to-top-z-index - Stacking order.
 * @cssprop --war-back-to-top-label-max - Widest the visible label may grow (default 12ch).
 * @cssprop --war-back-to-top-ring-width - Progress ring thickness (default 3px).
 * @cssprop --war-back-to-top-shadow - Custom shadow overriding `elevation`.
 * @cssprop --war-back-to-top-blur - Backdrop blur radius (default 0px).
 */
export class WarBackToTop extends BackToTopBaseRender {
  static readonly keyboardMap = Object.freeze({
    activation: ['Enter', 'Space'],
    navigation: ['Tab', 'Shift+Tab'],
    shortcut: 'Configured with the shortcut attribute; ignored in editable fields.',
    dismiss: ['Escape'],
  });

  static readonly parts = BACK_TO_TOP_PARTS;
  static readonly states = BACK_TO_TOP_STATES;
  static readonly tokens = backToTopTokenDefaults;

  static createTheme(brand: WarBackToTopBrand): WarBackToTopBrandTheme {
    return createWarBackToTopTheme(brand);
  }

  static exportTokens(theme?: Pick<WarBackToTopBrandTheme, 'tokens'>): string {
    return exportWarBackToTopTokens(theme?.tokens);
  }

  static readonly colorScales = BACK_TO_TOP_COLOR_SCALES;
  static readonly themes = BACK_TO_TOP_THEMES;

  /** Turns local-only diagnostics warnings on (`diagnostics()`). Off by default in production. */
  static diagnosticsEnabled = false;

  /** Global switch for `data-testid` attributes and `eventLog` recording. */
  static get testHooks(): boolean {
    return warBackToTopTestHooks.enabled;
  }

  static set testHooks(value: boolean) {
    warBackToTopTestHooks.enabled = Boolean(value);
  }

  /** Counters of the shared resize and visibility observers across all instances. */
  static observerStats(): ReturnType<typeof sharedBackToTopObserverStats> {
    return sharedBackToTopObserverStats();
  }

  /** Reference states for visual regression and accessibility suites. */
  static get referenceStates(): readonly WarBackToTopReferenceState[] {
    return WAR_BACK_TO_TOP_REFERENCE_STATES;
  }

  static override properties = {
    container: { reflect: true },
    threshold: {},
    showOnUp: { type: Boolean, attribute: 'show-on-up' },
    upTolerancePx: { type: Number, attribute: 'up-tolerance-px' },
    delayMs: { type: Number, attribute: 'delay-ms' },
    transition: { reflect: true },
    visible: {
      converter: {
        fromAttribute: (value: string | null) =>
          value === null ? undefined : value !== 'false',
      },
    },
    minPageRatio: { type: Number, attribute: 'min-page-ratio' },
    avoidFooter: { attribute: 'avoid-footer' },
    footerOffsetPx: { type: Number, attribute: 'footer-offset-px' },
    footerBehavior: { attribute: 'footer-behavior' },
    showIn: { attribute: 'show-in' },
    showOnJump: { type: Boolean, attribute: 'show-on-jump' },
    viewportMode: { attribute: 'viewport-mode' },
    scrollBehavior: { attribute: 'scroll-behavior' },
    durationMs: { type: Number, attribute: 'duration-ms' },
    easing: {},
    adaptiveDuration: { type: Boolean, attribute: 'adaptive-duration' },
    speedPxPerMs: { type: Number, attribute: 'speed-px-per-ms' },
    minDurationMs: { type: Number, attribute: 'min-duration-ms' },
    maxDurationMs: { type: Number, attribute: 'max-duration-ms' },
    interruptible: {
      converter: { fromAttribute: (value: string | null) => value !== 'false' },
    },
    target: {},
    offsetPx: { type: Number, attribute: 'offset-px' },
    focusTarget: { attribute: 'focus-target' },
    hashMode: { attribute: 'hash-mode' },
    hashHistory: { attribute: 'hash-history' },
    scrollAncestors: { type: Boolean, attribute: 'scroll-ancestors' },
    restoreScroll: { attribute: 'restore-scroll' },
    scrollDirection: { attribute: 'scroll-direction', reflect: true },
    dynamicHeight: { attribute: 'dynamic-height' },
    position: { reflect: true },
    offset: { type: Number },
    avoid: {},
    mode: { reflect: true },
    icon: { reflect: true },
    showLabel: { type: Boolean, attribute: 'show-label', reflect: true },
    expandOnHover: {
      type: Boolean,
      attribute: 'expand-on-hover',
      reflect: true,
    },
    progress: { type: Boolean, reflect: true },
    showPercent: { type: Boolean, attribute: 'show-percent' },
    announceMilestones: {
      attribute: 'announce-milestones',
      converter: { fromAttribute: (value: string | null) => value !== 'false' },
    },
    safeArea: {
      attribute: 'safe-area',
      converter: { fromAttribute: (value: string | null) => value !== 'false' },
    },
    zIndex: { type: Number, attribute: 'z-index' },
    elevation: { type: Number, reflect: true },
    responsive: {
      converter: {
        fromAttribute: (value: string | null) => parseRules(value),
      },
    },
    label: { reflect: true },
    tone: { reflect: true },
    appearance: { reflect: true },
    size: { reflect: true },
    shape: { reflect: true },
    tooltip: {},
    tooltipDelayMs: { type: Number, attribute: 'tooltip-delay-ms' },
    badge: { type: Number },
    badgeTarget: { attribute: 'badge-target' },
    sections: {},
    confirm: { converter: enabledAttribute, reflect: true },
    confirmMessage: { attribute: 'confirm-message' },
    disabled: { converter: enabledAttribute, reflect: true },
    loading: { converter: enabledAttribute, reflect: true },
    resetOnRoute: { converter: enabledAttribute, attribute: 'reset-on-route' },
    shortcut: {},
    printHidden: { converter: enabledAttribute, attribute: 'print-hidden', reflect: true },
    textAlternative: { attribute: 'text-alternative' },
    announceLevel: { attribute: 'announce-level', reflect: true },
    showOnFocus: { converter: enabledAttribute, attribute: 'show-on-focus', reflect: true },
    motion: { reflect: true },
    touchTargets: { converter: enabledAttribute, attribute: 'touch-targets', reflect: true },
    locale: { reflect: true },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    numberingSystem: { attribute: 'numbering-system' },
    currency: {},
    unit: {},
    unitSystem: { attribute: 'unit-system' },
    bidi: { reflect: true },
    isolate: { type: Boolean, reflect: true },
    messageFormat: { attribute: false },
    pseudoLocale: { attribute: 'pseudo-locale', reflect: true },
    collator: { attribute: false },
    abbreviate: { type: Boolean, reflect: true },
    maxChars: { type: Number, attribute: 'max-chars' },
    writingMode: { attribute: 'writing-mode', reflect: true },
    lineHeight: { type: Number, attribute: 'line-height' },
    changeSummary: { state: true },

    theme: { reflect: true },
    density: { reflect: true },
    colorScale: { attribute: 'color-scale', reflect: true },
    nonce: {},
    renderBudget: { type: Number, attribute: 'render-budget' },
    maxPoints: { type: Number, attribute: 'max-points', reflect: true },
    sampling: { reflect: true },
    windowOffset: { type: Number, attribute: 'window-offset' },
    animated: { converter: enabledAttribute, reflect: true },
    lazyParts: { type: Boolean, attribute: 'lazy-parts', reflect: true },
    lazy: { converter: enabledAttribute },
    emptyMessage: { attribute: 'empty-message' },
    invalid: { converter: enabledAttribute, reflect: true },
    invalidMessage: { attribute: 'invalid-message' },
    partial: { type: Boolean, reflect: true },
    resizeMode: { attribute: 'resize-mode', reflect: true },
    minSize: { type: Number, attribute: 'min-size' },
    fixedLocale: { attribute: 'fixed-locale', reflect: true },
    diagnosticsEnabled: { type: Boolean, attribute: 'diagnostics-enabled' },
    clock: { attribute: false },
    focusReturn: { attribute: false },
    lift: { state: true },
    ratio: { state: true },
    announcement: { state: true },
    tooltipOpen: { state: true },
    confirming: { state: true },
    exporting: { state: true },
    errorInfo: { state: true },
    partsReady: { state: true },
    compact: { state: true },
    featureStates: { state: true },
    invalidValue: { state: true },
    pausedState: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    backToTopStylesLayout,
    backToTopStylesTones,
    backToTopStylesModes,
  ];

  declare position:
    | 'bottom-end'
    | 'bottom-start'
    | 'top-end'
    | 'top-start'
    | 'bottom'
    | 'top'
    | 'start'
    | 'end';
  declare offset: number | undefined;
  declare avoid: string | undefined;
  declare mode: 'fixed' | 'inline';
  declare icon: 'arrow' | 'chevron' | 'none';
  declare showLabel: boolean;
  declare expandOnHover: boolean;
  declare progress: boolean;
  declare showPercent: boolean;
  declare announceMilestones: boolean;
  declare safeArea: boolean;
  declare zIndex: number | undefined;
  declare elevation: number;
  declare responsive:
    | Array<{
        minWidth?: number;
        maxWidth?: number;
        size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
        position?:
          | 'bottom-end'
          | 'bottom-start'
          | 'top-end'
          | 'top-start'
          | 'bottom'
          | 'top'
          | 'start'
          | 'end';
        hidden?: boolean;
      }>
    | string
    | undefined;
  declare private ratio: number;
  declare private announcement: string;
  declare container: string | Element | null | undefined;
  declare threshold: string | number;
  declare showOnUp: boolean;
  declare upTolerancePx: number;
  declare delayMs: number;
  declare transition: 'fade' | 'slide' | 'scale' | 'none';
  declare visible: boolean | undefined;
  declare minPageRatio: number;
  declare avoidFooter: string | undefined;
  declare footerOffsetPx: number;
  declare footerBehavior: 'lift' | 'hide';
  declare showIn: string | undefined;
  declare showOnJump: boolean;
  declare viewportMode: 'layout' | 'visual' | 'stable';
  declare scrollBehavior: 'smooth' | 'auto';
  declare durationMs: number;
  declare easing: string;
  declare adaptiveDuration: boolean;
  declare speedPxPerMs: number;
  declare minDurationMs: number;
  declare maxDurationMs: number;
  declare interruptible: boolean;
  declare target: string | Element | null | undefined;
  declare offsetPx: number;
  declare focusTarget: string | undefined;
  declare hashMode: 'keep' | 'clear' | 'set';
  declare hashHistory: 'replace' | 'push';
  declare scrollAncestors: boolean;
  declare restoreScroll: 'auto' | 'off';
  declare scrollDirection: 'up' | 'down';
  declare dynamicHeight: 'fixed' | 'follow';
  declare label: string;
  declare tone:
    | 'primary'
    | 'neutral'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | undefined;
  declare appearance: 'filled' | 'outlined' | 'soft' | undefined;
  declare size: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  declare shape: 'circle' | 'rounded' | 'square' | 'pill';
  declare tooltip: string | undefined;
  declare tooltipDelayMs: number;
  declare badge: number;
  declare badgeTarget: string | undefined;
  declare sections: string | undefined;
  declare confirm: boolean;
  declare confirmMessage: string;
  declare disabled: boolean;
  declare loading: boolean;
  declare resetOnRoute: boolean;
  declare shortcut: string | undefined;
  declare printHidden: boolean;
  declare textAlternative: string | undefined;
  declare announceLevel: 'off' | 'polite' | 'assertive';
  declare showOnFocus: boolean;
  declare motion: 'auto' | 'reduce' | 'full';
  declare touchTargets: boolean;
  declare locale: string;
  declare numberFormat: Intl.NumberFormatOptions | undefined;
  declare dateFormat: Intl.DateTimeFormatOptions | undefined;
  declare calendar: string;
  declare timeZone: string;
  declare numberingSystem: string;
  declare currency: string;
  declare unit: string;
  declare unitSystem: 'metric' | 'imperial' | '';
  declare bidi: 'auto' | 'ltr' | 'rtl';
  declare isolate: boolean;
  declare messageFormat: Message | undefined;
  declare pseudoLocale: 'off' | 'expand' | 'mirror' | 'full';
  declare collator: Intl.CollatorOptions | undefined;
  declare abbreviate: boolean;
  declare maxChars: number;
  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr' | 'sideways-rl' | 'sideways-lr';
  declare lineHeight: number;
  declare private changeSummary: string;

  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast';
  declare density: 'compact' | 'comfortable' | 'spacious';
  declare colorScale: 'accessible' | 'sequential' | 'diverging' | 'warm' | 'cool';
  declare nonce: string;
  declare renderBudget: number;
  declare maxPoints: number;
  declare sampling: 'cap' | 'compact' | 'round' | 'window';
  declare windowOffset: number;
  declare animated: boolean;
  declare lazyParts: boolean;
  declare lazy: boolean;
  declare emptyMessage: string;
  declare invalid: boolean;
  declare invalidMessage: string;
  declare partial: boolean;
  declare resizeMode: 'none' | 'observe' | 'adapt';
  declare minSize: number;
  declare fixedLocale: string;
  declare diagnosticsEnabled: boolean;
  declare clock: WarBackToTopClock | undefined;
  declare focusReturn: HTMLElement | undefined;
  declare private tooltipOpen: boolean;
  declare private confirming: boolean;
  declare private exporting: boolean;
  declare private lift: number;
  declare private errorInfo: WarBackToTopErrorState | undefined;
  declare private partsReady: boolean;
  declare private compact: boolean;
  declare private featureStates: Record<string, WarBackToTopFeatureState>;
  declare private invalidValue: boolean;
  declare private pausedState: boolean;

  constructor() {
    super();
    this.threshold = 300;
    this.showOnUp = false;
    this.upTolerancePx = 8;
    this.delayMs = 0;
    this.transition = 'fade';
    this.minPageRatio = 0;
    this.footerOffsetPx = 16;
    this.footerBehavior = 'lift';
    this.showOnJump = false;
    this.viewportMode = 'layout';
    this.scrollBehavior = 'smooth';
    this.durationMs = 0;
    this.easing = DEFAULT_EASING;
    this.adaptiveDuration = false;
    this.speedPxPerMs = 2;
    this.minDurationMs = 200;
    this.maxDurationMs = 1000;
    this.interruptible = true;
    this.offsetPx = 0;
    this.hashMode = 'keep';
    this.hashHistory = 'replace';
    this.scrollAncestors = false;
    this.restoreScroll = 'auto';
    this.scrollDirection = 'up';
    this.dynamicHeight = 'fixed';
    this.label = '';
    this.size = 'md';
    this.shape = 'circle';
    this.tooltipDelayMs = 500;
    this.badge = 0;
    this.confirm = false;
    this.confirmMessage = '';
    this.disabled = false;
    this.loading = false;
    this.resetOnRoute = false;
    this.printHidden = true;
    this.textAlternative = '';
    this.announceLevel = 'polite';
    this.showOnFocus = true;
    this.motion = 'auto';
    this.touchTargets = true;
    this.locale = '';
    this.calendar = '';
    this.timeZone = '';
    this.numberingSystem = '';
    this.currency = '';
    this.unit = '';
    this.unitSystem = '';
    this.bidi = 'auto';
    this.isolate = true;
    this.pseudoLocale = 'off';
    this.abbreviate = false;
    this.maxChars = 24;
    this.writingMode = 'horizontal-tb';
    this.lineHeight = 0;
    this.changeSummary = '';

    this.theme = 'auto';
    this.density = 'comfortable';
    this.colorScale = 'accessible';
    this.nonce = '';
    this.renderBudget = DEFAULT_BACK_TO_TOP_RENDER_BUDGET_MS;
    this.maxPoints = 0;
    this.sampling = 'cap';
    this.windowOffset = 0;
    this.animated = true;
    this.lazyParts = false;
    this.lazy = true;
    this.emptyMessage = '';
    this.invalid = false;
    this.invalidMessage = '';
    this.partial = false;
    this.resizeMode = 'none';
    this.minSize = 0;
    this.fixedLocale = '';
    this.diagnosticsEnabled = false;
    this.lift = 0;
    this.position = 'bottom-end';
    this.mode = 'fixed';
    this.icon = 'arrow';
    this.showLabel = false;
    this.expandOnHover = false;
    this.progress = false;
    this.showPercent = false;
    this.announceMilestones = true;
    this.safeArea = true;
    this.elevation = 0;
    this.ratio = 0;
    this.announcement = '';
    this.tooltipOpen = false;
    this.confirming = false;
    this.exporting = false;
    this.errorInfo = undefined;
    this.partsReady = true;
    this.compact = false;
    this.featureStates = {};
    this.invalidValue = false;
    this.pausedState = false;
  }
}

defineWarElement('back-to-top', WarBackToTop);

export { type WarBackToTopTransition, type WarBackToTopFooterBehavior, type WarBackToTopViewportMode, type WarBackToTopScrollBehavior, type WarBackToTopDirection, type WarBackToTopHashMode, type WarBackToTopHashHistory, type WarBackToTopRestoreMode, type WarBackToTopDynamicHeight, type WarBackToTopMotion, type WarBackToTopAnnounceLevel, type WarBackToTopVisibilityDetail, type WarBackToTopScrollDetail, type WarBackToTopScrollResult, type WarBackToTopInteractionDetail, type WarBackToTopSectionDetail } from './back-to-top-types.js';
