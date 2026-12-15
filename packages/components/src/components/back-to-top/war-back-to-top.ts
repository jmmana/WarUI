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
import { loadFeature } from '../../base/features.js';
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
  isInvalidBackToTopValue,
  observeBackToTopSize,
  observeBackToTopVisibility,
  sharedBackToTopObserverStats,
  systemBackToTopClock,
  warBackToTopTestHooks,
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
import type * as Scale from './features/scale.js';
import { en as backToTopEnglish } from '@warlockcode/warui-core/i18n/messages/back-to-top';
import { registerMessages } from '../../base/messages.js';

registerMessages('back-to-top', 'en', backToTopEnglish);

const TRANSITIONS = ['fade', 'slide', 'scale', 'none'] as const;
const FOOTER_BEHAVIORS = ['lift', 'hide'] as const;
const VIEWPORT_MODES = ['layout', 'visual', 'stable'] as const;
const SCROLL_BEHAVIORS = ['smooth', 'auto'] as const;
const DIRECTIONS = ['up', 'down'] as const;
const HASH_MODES = ['keep', 'clear', 'set'] as const;
const HASH_HISTORIES = ['replace', 'push'] as const;
const RESTORE_MODES = ['auto', 'off'] as const;
const DYNAMIC_HEIGHTS = ['fixed', 'follow'] as const;
const MOTIONS = ['auto', 'reduce', 'full'] as const;
const ANNOUNCE_LEVELS = ['off', 'polite', 'assertive'] as const;
let nextBackToTopId = 0;
const JUMP_KEYS = {
  up: ['End', 'PageDown'],
  down: ['Home', 'PageUp'],
} as const;
const FOLLOW_DURATION_MS = 400;
const enabledAttribute = {
  fromAttribute: (value: string | null): boolean => value !== null && value !== 'false',
  toAttribute: (value: boolean): string | null => value ? '' : null,
};

export type WarBackToTopTransition = (typeof TRANSITIONS)[number];
export type WarBackToTopFooterBehavior = (typeof FOOTER_BEHAVIORS)[number];
export type WarBackToTopViewportMode = (typeof VIEWPORT_MODES)[number];
export type WarBackToTopScrollBehavior = (typeof SCROLL_BEHAVIORS)[number];
export type WarBackToTopDirection = (typeof DIRECTIONS)[number];
export type WarBackToTopHashMode = (typeof HASH_MODES)[number];
export type WarBackToTopHashHistory = (typeof HASH_HISTORIES)[number];
export type WarBackToTopRestoreMode = (typeof RESTORE_MODES)[number];
export type WarBackToTopDynamicHeight = (typeof DYNAMIC_HEIGHTS)[number];
export type WarBackToTopMotion = (typeof MOTIONS)[number];
export type WarBackToTopAnnounceLevel = (typeof ANNOUNCE_LEVELS)[number];
export type {
  WarBackToTopIcon,
  WarBackToTopMode,
  WarBackToTopPosition,
  WarBackToTopReason,
  WarBackToTopResponsiveRule,
  WarBackToTopScrollStatus,
};

export interface WarBackToTopVisibilityDetail {
  visible: boolean;
  reason: WarBackToTopReason;
  /** Scroll offset of the tracked container in pixels. */
  position: number;
}

export interface WarBackToTopScrollDetail {
  behavior: WarBackToTopScrollBehavior;
  /** Tracked scroll container, `null` for the window. */
  container: Element | null;
  trigger: 'user' | 'api';
  direction: WarBackToTopDirection;
  /** Destination scroll offset in pixels, measured now. */
  top: number;
  /** Element scrolled to, `null` for the start or end of the container. */
  target: Element | null;
  /** Animation length in milliseconds; 0 when the browser or an instant jump does the scrolling. */
  durationMs: number;
}

export interface WarBackToTopScrollResult {
  status: WarBackToTopScrollStatus;
  /** Scroll offset of the tracked container when the motion ended. */
  top: number;
  trigger: 'user' | 'api';
}

export interface WarBackToTopInteractionDetail {
  action: 'scroll' | 'badge' | 'section-next' | 'section-previous';
  source: 'click' | 'shortcut';
  direction: WarBackToTopDirection;
  position: number;
  badgeCount: number;
}

export interface WarBackToTopSectionDetail {
  direction: 'next' | 'previous';
  index: number;
  target: Element;
}

interface Metrics {
  top: number;
  scrollHeight: number;
  client: number;
  viewportTop: number;
  viewportBottom: number;
}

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
export class WarBackToTop extends WarElement {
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
  static async observerStats(): Promise<
    ReturnType<typeof sharedBackToTopObserverStats>
  > {
    return (await import('./features/extras.js')).observerStats();
  }

  /** Reference states for visual regression and accessibility suites. */
  static async getReferenceStates(): Promise<
    readonly WarBackToTopReferenceState[]
  > {
    return (await import('./features/extras.js')).referenceStates;
  }

  static override features = {
    scale: {
      props: { maxPoints: 0, sampling: 'cap', windowOffset: 0 },
      load: () => import('./features/scale.js'),
    },
  };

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
    css`
      :host {
        display: inline-block;
        position: fixed;
        --war-back-to-top-fill: var(--war-color-primary);
        --war-back-to-top-text: var(--war-color-on-primary);
        --war-back-to-top-stroke: var(--war-color-primary);
        --war-back-to-top-gap: var(
          --war-back-to-top-edge,
          var(--war-back-to-top-offset, var(--war-space-lg))
        );
        --war-back-to-top-safe-top: env(safe-area-inset-top, 0px);
        --war-back-to-top-safe-bottom: env(safe-area-inset-bottom, 0px);
        --war-back-to-top-safe-inline: max(
          env(safe-area-inset-left, 0px),
          env(safe-area-inset-right, 0px)
        );
        --war-back-to-top-x: calc(
          var(--war-back-to-top-gap) + var(--war-back-to-top-safe-inline)
        );
        --war-back-to-top-y-start: calc(
          var(--war-back-to-top-gap) + var(--war-back-to-top-safe-top)
        );
        --war-back-to-top-y-end: calc(
          var(--war-back-to-top-gap) + var(--war-back-to-top-safe-bottom)
        );
        inset: auto;
        inset-inline-end: var(--war-back-to-top-x);
        inset-block-end: var(--war-back-to-top-y-end);
        z-index: var(
          --war-back-to-top-layer,
          var(--war-back-to-top-z-index, 10)
        );
      }
      :host([theme='dark']) { color-scheme: dark; }
      :host([theme='light']) { color-scheme: light; }
      :host([theme='auto']) { color-scheme: light dark; }
      :host([theme='dark']) {
        --war-back-to-top-background: var(--war-color-neutral-800, oklch(0.24 0 0));
        --war-back-to-top-foreground: var(--war-color-neutral-50, oklch(0.98 0 0));
        --war-back-to-top-border: var(--war-color-neutral-500, oklch(0.55 0 0));
        --war-back-to-top-surface: var(--war-color-neutral-900, oklch(0.18 0 0));
        --war-back-to-top-on-surface: var(--war-color-neutral-50, oklch(0.98 0 0));
        --war-back-to-top-tooltip-background: var(--war-color-neutral-900, oklch(0.18 0 0));
        --war-back-to-top-tooltip-foreground: var(--war-color-neutral-50, oklch(0.98 0 0));
      }
      @media (prefers-color-scheme: dark) {
        :host([theme='auto']) {
          --war-back-to-top-background: var(--war-color-neutral-800, oklch(0.24 0 0));
          --war-back-to-top-foreground: var(--war-color-neutral-50, oklch(0.98 0 0));
          --war-back-to-top-border: var(--war-color-neutral-500, oklch(0.55 0 0));
        --war-back-to-top-surface: var(--war-color-neutral-900, oklch(0.18 0 0));
        --war-back-to-top-on-surface: var(--war-color-neutral-50, oklch(0.98 0 0));
        --war-back-to-top-tooltip-background: var(--war-color-neutral-900, oklch(0.18 0 0));
        --war-back-to-top-tooltip-foreground: var(--war-color-neutral-50, oklch(0.98 0 0));
        }
      }
      :host([theme='high-contrast']) {
        --war-back-to-top-background: Canvas;
        --war-back-to-top-foreground: CanvasText;
        --war-back-to-top-border: CanvasText;
        --war-back-to-top-surface: Canvas;
        --war-back-to-top-on-surface: CanvasText;
        --war-back-to-top-tooltip-background: Canvas;
        --war-back-to-top-tooltip-foreground: CanvasText;
        --war-back-to-top-shadow: none;
        --war-back-to-top-focus-ring: Highlight;
        --war-border-width: 2px;
      }
      :host([density='compact']) {
        --war-back-to-top-density: compact;
      }
      :host([density='spacious']) {
        --war-back-to-top-density: spacious;
      }
      :host([color-scale='sequential']) {
        --war-back-to-top-fill: color-mix(in oklch, var(--war-back-to-top-palette-primary, var(--war-color-primary)) 84%, var(--war-color-surface));
      }
      :host([color-scale='diverging']) {
        --war-back-to-top-fill: color-mix(in oklch, var(--war-back-to-top-palette-danger, var(--war-color-warning)) 50%, var(--war-back-to-top-palette-accent, var(--war-color-info)));
      }
      :host([color-scale='warm']) {
        --war-back-to-top-fill: var(--war-back-to-top-palette-danger, var(--war-color-danger));
      }
      :host([color-scale='cool']) {
        --war-back-to-top-fill: var(--war-back-to-top-palette-accent, var(--war-color-info));
      }
      :host([data-animate='off']) [part='base'],
      :host([data-animate='off']) .bar,
      :host([data-animate='off']) [part='label'] {
        transition: none;
      }
      :host([data-compact]) [part='label'] {
        display: none;
      }
      [part='state-message'],
      [part='feature-placeholder'] {
        display: inline-block;
        margin-inline-start: var(--war-space-xs, 0.25rem);
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-back-to-top-on-surface, var(--war-color-text));
      }
      [part='retry'] {
        margin-inline-start: var(--war-space-xs, 0.25rem);
        padding: var(--war-space-2xs, 0.125rem) var(--war-space-xs, 0.5rem);
        border: var(--war-border-width, 1px) solid var(--war-back-to-top-border, currentColor);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-back-to-top-surface, var(--war-color-surface));
        color: var(--war-back-to-top-on-surface, var(--war-color-text));
        cursor: pointer;
      }

      :host([data-direction='rtl']) {
        direction: rtl;
        inset-inline-start: var(--war-back-to-top-x);
        inset-inline-end: auto;
      }
      :host([data-direction='ltr']) {
        direction: ltr;
      }
      :host([data-exporting]) {
        display: none !important;
      }
      :host([data-touch-targets='off']) [part='base'] {
        min-inline-size: var(--war-back-to-top-box);
        min-block-size: var(--war-back-to-top-box);
      }
      :host([data-safe-area='off']) {
        --war-back-to-top-safe-top: 0px;
        --war-back-to-top-safe-bottom: 0px;
        --war-back-to-top-safe-inline: 0px;
      }
      :host([mode='inline']) {
        position: relative;
        inset: auto !important;
        z-index: auto;
        margin: 0 !important;
        translate: none;
      }
      :host([data-position='bottom-start']) {
        inset-inline: var(--war-back-to-top-x) auto;
      }
      :host([data-position='top-end']) {
        inset-block: var(--war-back-to-top-y-start) auto;
      }
      :host([data-position='top-start']) {
        inset-inline: var(--war-back-to-top-x) auto;
        inset-block: var(--war-back-to-top-y-start) auto;
      }
      :host([data-position='bottom']),
      :host([data-position='top']) {
        inset-inline: var(--war-back-to-top-safe-inline);
        margin-inline: auto;
        inline-size: fit-content;
      }
      :host([data-position='top']) {
        inset-block: var(--war-back-to-top-y-start) auto;
      }
      :host([data-position='start']),
      :host([data-position='end']) {
        inset-block: var(--war-back-to-top-safe-top)
          var(--war-back-to-top-safe-bottom);
        margin-block: auto;
        block-size: fit-content;
      }
      :host([data-position='start']) {
        inset-inline: var(--war-back-to-top-x) auto;
      }
      :host([data-position='end']) {
        inset-inline: auto var(--war-back-to-top-x);
      }
      :host([data-lift]) [part='base'] {
        inset-block-start: calc(-1 * var(--war-back-to-top-lift, 0px));
      }
      :host([data-size='xs']) {
        --war-back-to-top-computed-box: calc(var(--war-control-block-size) * 0.75);
      }
      :host([data-size='sm']) {
        --war-back-to-top-computed-box: calc(var(--war-control-block-size) * 0.875);
      }
      :host([data-size='lg']) {
        --war-back-to-top-computed-box: calc(var(--war-control-block-size) * 1.25);
      }
      :host([data-size='xl']) {
        --war-back-to-top-computed-box: calc(var(--war-control-block-size) * 1.5);
      }
      :host([density='compact']) [part='base'] {
        padding: var(--war-back-to-top-padding, 0.25rem);
      }
      :host([density='spacious']) [part='base'] {
        padding: var(--war-back-to-top-padding, 0.5rem);
      }
      :host([data-visual-state='hovered']) [part='base'] { filter: brightness(1.08); }
      :host([data-visual-state='focused']) [part='base'] { outline: 3px solid var(--war-back-to-top-focus-ring, Highlight); outline-offset: 3px; }
      :host([data-visual-state='disabled']) [part='base'] { cursor: not-allowed; opacity: 0.55; }
      :host([data-visual-state='loading']) [part='base'] { cursor: progress; }
      :host([data-visual-state='empty']) [part='empty'] { display: block; }
      ${toneStyles('back-to-top')}
      [part='base'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        position: relative;
        inset-block-start: calc(-1 * var(--war-back-to-top-lift, 0px));
        inline-size: var(--war-back-to-top-box);
        block-size: var(--war-back-to-top-box);
        min-inline-size: 2.75rem;
        min-block-size: 2.75rem;
        padding: 0;
        border: var(--war-border-width) solid

        inset-block-start: 0;
        inline-size: var(--war-back-to-top-box, var(--war-back-to-top-computed-box, var(--war-control-block-size)));
        block-size: var(--war-back-to-top-box, var(--war-back-to-top-computed-box, var(--war-control-block-size)));
        min-inline-size: var(--war-back-to-top-min-target, 2.75rem);
        min-block-size: var(--war-back-to-top-min-target, 2.75rem);
        padding: var(--war-back-to-top-padding, 0);
        border: var(--war-border-width, 1px) solid
          var(--war-back-to-top-border, var(--war-back-to-top-stroke));
        border-radius: var(--war-back-to-top-radius, 50%);
        background: var(
          --war-back-to-top-background,
          var(--war-back-to-top-fill)
        );
        color: var(--war-back-to-top-foreground, var(--war-back-to-top-text));
        font-family: var(--war-back-to-top-font-family, inherit);
        font-size: var(--war-back-to-top-font-size, inherit);
        font-weight: var(--war-back-to-top-font-weight, inherit);
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transition:
          opacity var(--war-back-to-top-duration, var(--war-duration-fast)),
          translate var(--war-back-to-top-duration, var(--war-duration-fast)),
          scale var(--war-back-to-top-duration, var(--war-duration-fast)),
          visibility 0s linear
            var(--war-back-to-top-duration, var(--war-duration-fast));
      }
      [part='base']:focus-visible,
      [part='confirm']:focus-visible,
      [part='cancel']:focus-visible,
      [part='previous-section']:focus-visible,
      [part='next-section']:focus-visible {
        outline: 3px solid Highlight;
        outline-offset: 3px;
      }
      [part='content'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        max-inline-size: 100%;
      }
      [part='badge'] {
        position: absolute;
        inset-block-start: -0.25em;
        inset-inline-end: -0.25em;
        min-inline-size: 1.25em;
        padding-inline: 0.25em;
        border-radius: var(--war-radius-full);
        background: var(--war-back-to-top-badge-background, var(--war-color-danger));
        color: var(--war-back-to-top-badge-foreground, var(--war-color-on-danger));
        font-size: 0.7em;
        line-height: 1.25;
        font-variant-numeric: tabular-nums;
      }
      [part='spinner'] {
        inline-size: 1em;
        block-size: 1em;
        border: 2px solid currentColor;
        border-inline-end-width: 0;
        border-radius: var(--war-radius-full);
        animation: war-back-to-top-spin 700ms linear infinite;
      }
      [part='tooltip'] {
        position: absolute;
        inset-block-end: calc(100% + var(--war-space-xs));
        inset-inline-end: 0;
        max-inline-size: min(24rem, 80vw);
        padding: var(--war-space-xs) var(--war-space-sm);
        border-radius: var(--war-back-to-top-tooltip-radius, var(--war-radius-sm));
        font-family: var(--war-back-to-top-font-family, inherit);
        font-weight: var(--war-back-to-top-font-weight, inherit);
        font-size: var(--war-back-to-top-font-size, var(--war-font-size-sm));
        background: var(--war-back-to-top-tooltip-background, var(--war-color-inverse-surface));
        color: var(--war-back-to-top-tooltip-foreground, var(--war-color-inverse-on-surface));
        font-size: var(--war-font-size-sm);
        white-space: normal;
      }
      [part='section-controls'] {
        display: flex;
        gap: var(--war-space-xs);
        justify-content: center;
      }
      [part='section-controls'][hidden] {
        display: none;
      }
      [part='section-controls'] button,
      [part='confirmation'] button {
        font: inherit;
      }
      [part='confirmation'] {
        position: absolute;
        inset-block-end: calc(100% + var(--war-space-xs));
        inset-inline-end: 0;
        display: grid;
        gap: var(--war-space-xs);
        min-inline-size: 12rem;
        padding: var(--war-space-sm);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-back-to-top-surface, var(--war-color-surface));
        color: var(--war-back-to-top-on-surface, var(--war-color-on-surface));
      }
      @keyframes war-back-to-top-spin {
        to { transform: rotate(1turn); }
      }
      :host([motion='reduce']) [part='base'],
      :host([motion='reduce']) .bar,
      :host([motion='reduce']) [part='label'] {
        transition: none;
      }
      :host([motion='reduce'])[transition]:not([data-state='shown'])
        [part='base'] {
        translate: none;
        scale: none;
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) [part='spinner'] { animation: none; }
      }
      :host([motion='reduce']) [part='spinner'] { animation: none; }
      [part='base']::after {
        content: '';
        position: absolute;
        inset-inline-start: 50%;
        inset-block-start: 50%;
        inline-size: max(100%, 2.75rem);
        block-size: max(100%, 2.75rem);
        translate: -50% -50%;
      }
      :host([dir='rtl']) [part='base']::after,
      :host([data-direction='rtl']) [part='base']::after,
      :host(:dir(rtl)) [part='base']::after {
        translate: 50% -50%;
      }
      :host([show-label]) [part='base'],
      :host([expand-on-hover]) [part='base'] {
        inline-size: auto;
        min-inline-size: var(--war-back-to-top-box, var(--war-back-to-top-computed-box, var(--war-control-block-size)));
        border-radius: var(--war-back-to-top-radius, var(--war-radius-full));
        padding-inline: calc(var(--war-back-to-top-box, var(--war-back-to-top-computed-box, var(--war-control-block-size))) * 0.28);
      }
      :host([show-label][shape='rounded']) [part='base'],
      :host([expand-on-hover][shape='rounded']) [part='base'] {
        border-radius: var(--war-back-to-top-radius, var(--war-radius-md));
      }
      :host([show-label][shape='square']) [part='base'],
      :host([expand-on-hover][shape='square']) [part='base'] {
        border-radius: var(--war-back-to-top-radius, 0);
      }
      [part='label'] {
        display: inline-block;
        max-inline-size: var(--war-back-to-top-label-max, 12ch);
        writing-mode: var(--war-back-to-top-writing-mode, horizontal-tb);
        line-height: var(--war-back-to-top-line-height, 1.5);
        unicode-bidi: isolate;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        pointer-events: none;
      }
      :host(:not([isolate])) [part='label'] {
        unicode-bidi: normal;
      }
      [part='icon'] + [part='label'],
      [part='percent'] + [part='label'] {
        margin-inline-start: 0.5em;
      }
      :host([expand-on-hover]:not([show-label])) [part='label'] {
        max-inline-size: 0;
        margin-inline-start: 0;
        opacity: 0;
        transition:
          max-inline-size
            var(--war-back-to-top-duration, var(--war-duration-fast)),
          margin var(--war-back-to-top-duration, var(--war-duration-fast)),
          opacity var(--war-back-to-top-duration, var(--war-duration-fast));
      }
      [part='percent'] {
        font-size: 0.75em;
        font-variant-numeric: tabular-nums;
        pointer-events: none;
      }
      [part='ring'] {
        position: absolute;
        inset: calc(-1.5 * var(--war-back-to-top-ring-width, 3px));
        inline-size: calc(100% + 3 * var(--war-back-to-top-ring-width, 3px));
        block-size: calc(100% + 3 * var(--war-back-to-top-ring-width, 3px));
        rotate: -90deg;
        overflow: visible;
        pointer-events: none;
      }
      [part='ring'] circle {
        fill: none;
        stroke-width: var(--war-back-to-top-ring-width, 3px);
        vector-effect: non-scaling-stroke;
      }
      .track {
        stroke: var(--war-back-to-top-stroke);
        opacity: 0.25;
      }
      .bar {
        stroke: var(--war-back-to-top-stroke);
        stroke-linecap: round;
        stroke-dasharray: 100;
        transition: stroke-dashoffset var(--war-back-to-top-duration, 150ms);
      }
      .sr {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      :host([elevation='1']) [part='base'] {
        box-shadow: var(
          --war-back-to-top-shadow,
          0 1px 2px oklch(0 0 0 / 0.25)
        );
      }
      :host([elevation='2']) [part='base'] {
        box-shadow: var(
          --war-back-to-top-shadow,
          0 2px 6px oklch(0 0 0 / 0.28)
        );
      }
      :host([elevation='3']) [part='base'] {
        box-shadow: var(
          --war-back-to-top-shadow,
          0 4px 12px oklch(0 0 0 / 0.3)
        );
      }
      :host([elevation='4']) [part='base'] {
        box-shadow: var(
          --war-back-to-top-shadow,
          0 8px 20px oklch(0 0 0 / 0.32)
        );
      }
      :host([elevation='5']) [part='base'] {
        box-shadow: var(
          --war-back-to-top-shadow,
          0 12px 28px oklch(0 0 0 / 0.35)
        );
      }
      [part='base'] {
        backdrop-filter: blur(var(--war-back-to-top-blur, 0px));
      }
      :host([data-state='shown']) [part='base'] {
        opacity: 1;
        visibility: visible;
        transition-delay: 0s;
      }
      :host([shape='rounded']) [part='base'] {
        border-radius: var(--war-radius-md);
      }
      :host([shape='square']) [part='base'] {
        border-radius: 0;
      }
      :host([shape='pill']) [part='base'] {
        border-radius: var(--war-radius-full);
      }
      :host([transition='slide']:not([data-state='shown'])) [part='base'] {
        translate: 0 var(--war-space-lg);
      }
      :host([transition='scale']:not([data-state='shown'])) [part='base'] {
        scale: 0.8;
      }
      :host([transition='none']) [part='base'] {
        transition: none;
      }
      :host([scroll-direction='down']) svg {
        rotate: 180deg;
      }
      [part='icon'] {
        display: inline-flex;
        pointer-events: none;
      }
      svg {
        inline-size: 50%;
        block-size: 50%;
        fill: none;
        stroke: currentColor;
        stroke-width: 2;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      @media (hover: hover) {
        :host([expand-on-hover]:not([show-label]))
          [part='base']:is(:hover, :focus-visible)
          [part='label'] {
          max-inline-size: var(--war-back-to-top-label-max, 12ch);
          margin-inline-start: 0.5em;
          opacity: 1;
        }
      }
      @media print {
        :host([print-hidden]) {
          display: none;
        }
      }
      @media (forced-colors: active) {
        [part='base'] {
          border-color: ButtonText;
          background: ButtonFace;
          color: ButtonText;
          box-shadow: none;
          backdrop-filter: none;
        }
        [part='base']:focus-visible,
        [part='confirm']:focus-visible,
        [part='cancel']:focus-visible,
        [part='previous-section']:focus-visible,
        [part='next-section']:focus-visible {
          outline-color: Highlight;
        }
        .track {
          stroke: GrayText;
          opacity: 1;
        }
        .bar {
          stroke: Highlight;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full']))
          [part='base'],
        :host(:not([motion='full'])) .bar,
        :host(:not([motion='full'])) [part='label'] {
          transition: none;
        }
        :host(:not([motion='full']))[transition]:not([data-state='shown'])
          [part='base'] {
          translate: none;
          scale: none;
        }
      }
    `,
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

  private readonly localize = new LocalizeController(this);
  private readonly messages = new Messages();
  private lastLocale: string | undefined;
  private lastDirection: 'ltr' | 'rtl' | undefined;
  private readonly instanceTooltipId = `war-back-to-top-tooltip-${++nextBackToTopId}`;
  private tooltipTimer: unknown;
  private instanceStyle: HTMLStyleElement | undefined;
  private edgeOffset: string | undefined;
  private layerValue: string | undefined;
  private sectionIndex = -1;
  private confirmationWasOpen = false;
  private readonly tracker = new DirectionTracker();
  private shownState = false;
  private lastReason: WarBackToTopReason = 'top';
  private unbind: (() => void) | undefined;
  private tracked: Element | null | undefined;
  private frame: number | undefined;
  private delayTimer: unknown;
  private jumped = false;
  private stableHeight = 0;
  private active: Motion | undefined;
  private ruleHidden = false;
  private milestone = 0;
  private layerSet = false;
  private readonly avoider = new AvoidWatcher(() => this.schedule());
  private readonly log = new BackToTopRingLog<WarBackToTopLogEntry>(
    BACK_TO_TOP_EVENT_LOG_LIMIT,
  );
  private readonly warnings = new BackToTopRingLog<string>(
    BACK_TO_TOP_EVENT_LOG_LIMIT,
  );
  private readonly stats = {
    renders: 0,
    totalMs: 0,
    lastMs: 0,
    maxMs: 0,
    overBudget: 0,
    layoutReads: 0,
  };
  private readonly heldChanges = new Map<PropertyKey, true>();
  private readonly features = new Map<
    string,
    {
      loader: () => Promise<unknown>;
      state: WarBackToTopFeatureState;
      loads: number;
      promise?: Promise<void>;
      result?: unknown;
    }
  >();
  private pendingFault: { source: string; error: unknown } | undefined;
  private faultCount = 0;
  private stopSize: (() => void) | undefined;
  private stopVisible: (() => void) | undefined;
  private lastSize: { width: number; height: number } | undefined;
  private holdsFocus = false;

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

  private get activeClock(): WarBackToTopClock {
    return this.clock ?? systemBackToTopClock;
  }

  private get diagnosticsOn(): boolean {
    return this.diagnosticsEnabled || WarBackToTop.diagnosticsEnabled;
  }

  private warn(message: string): void {
    if (this.diagnosticsOn) this.warnings.push(message);
  }

  private testId(part: WarBackToTopTestPart): string | undefined {
    return warBackToTopTestHooks.testId(part);
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    if (WarBackToTop.testHooks) {
      this.log.push({
        type: `war-${name}`,
        detail,
        at: this.activeClock.now(),
      });
    }
    return super.emit(name, detail, options);
  }

  private get budget(): number {
    const value = Number(this.renderBudget);
    return Number.isFinite(value) && value > 0
      ? value
      : DEFAULT_BACK_TO_TOP_RENDER_BUDGET_MS;
  }

  /** Render timing counters since the element was created. */
  get perf(): WarBackToTopPerf {
    const { renders, totalMs, lastMs, maxMs, overBudget, layoutReads } =
      this.stats;
    return {
      renders,
      lastMs,
      maxMs,
      averageMs: renders === 0 ? 0 : totalMs / renders,
      budgetMs: this.budget,
      overBudget,
      layoutReads,
    };
  }

  /** True when rendering and scroll evaluation are paused via `pause()`. */
  get paused(): boolean {
    return this.pausedState;
  }

  /** Suspends rendering and scroll evaluation; changes made while paused flush on `resume()`. */
  pause(): void {
    this.pausedState = true;
    this.setAttribute('paused', '');
  }

  /** Resumes rendering and flushes changes coalesced while paused in one render. */
  resume(): void {
    this.pausedState = false;
    this.removeAttribute('paused');
    this.requestUpdate();
    if (this.isConnected) this.evaluate();
  }

  /** Applies multiple property changes in one batched render; unknown keys are ignored. */
  updateData(changes: Readonly<Record<string, unknown>>): Promise<boolean> {
    const known = WarBackToTop.properties as Record<string, { state?: boolean }>;
    for (const [name, value] of Object.entries(changes)) {
      if (known[name] && !known[name].state) {
        (this as unknown as Record<string, unknown>)[name] = value;
      } else {
        this.warn(`updateData ignored unknown property "${name}".`);
      }
    }
    return this.updateComplete;
  }

  /** Removes the element, clears timers/observers/logs and restores focus to `focusReturn`. */
  destroy(): void {
    let focused = this.holdsFocus;
    if (!focused) {
      try {
        focused = this.matches(':focus-within');
      } catch {
        focused = false;
      }
    }
    this.clearTimers();
    this.active?.stop('removed');
    this.unbind?.();
    this.unbindObservers();
    this.instanceStyle?.remove();
    this.instanceStyle = undefined;
    this.log.clear();
    this.warnings.clear();
    this.remove();
    if (focused && this.focusReturn?.isConnected) this.focusReturn.focus();
  }

  private clearTimers(): void {
    if (this.tooltipTimer !== undefined) {
      this.activeClock.clearTimeout(this.tooltipTimer);
      this.tooltipTimer = undefined;
    }
    if (this.delayTimer !== undefined) {
      this.activeClock.clearTimeout(this.delayTimer);
      this.delayTimer = undefined;
    }
    if (this.frame !== undefined) {
      this.view?.cancelAnimationFrame?.(this.frame);
      this.frame = undefined;
    }
  }

  /** Summarisation details for `badge` when `maxPoints > 0`. */
  async getBadgeSummary(): Promise<WarBackToTopCountSummary> {
    await loadFeature<typeof Scale>(this, 'scale');
    return this.badgeSummary_();
  }

  /** Summary used while rendering: exact until the scale feature has loaded. */
  private badgeSummary_(): WarBackToTopCountSummary {
    const scale = this.feature<typeof Scale>('scale');
    if (scale && this.maxPoints > 0) return scale.badgeSummary(this);
    const exact = String(this.badge);
    const method = this.sampling;
    return { summarised: false, text: exact, exact, hidden: 0, method };
  }

  /** Windows or samples matched sections when `maxPoints > 0`. */
  async windowedSections(): Promise<WarBackToTopWindowResult<Element>> {
    const scale = await loadFeature<typeof Scale>(this, 'scale');
    const all = this.sections ? this.queryAll(this.sections) : [];
    return scale!.windowedSections(this, all);
  }

  /** Current view/data health state: `ready`, `empty`, `loading`, `partial`, `invalid` or `error`. */
  get health(): WarBackToTopHealth {
    if (this.errorInfo) return 'error';
    if (this.loading) return 'loading';
    if (this.invalid || this.invalidValue) return 'invalid';
    if (this.partial) return 'partial';
    if (
      this.emptyMessage.trim() ||
      (this.sections && this.queryAll(this.sections).length === 0)
    ) {
      return 'empty';
    }
    return 'ready';
  }

  /** Last contained runtime fault, or `undefined` when healthy. */
  get errorState(): WarBackToTopErrorState | undefined {
    return this.errorInfo;
  }

  private recordFault(source: string, error: unknown): void {
    this.pendingFault = { source, error };
    queueMicrotask(() => this.flushFault());
  }

  private flushFault(): void {
    const fault = this.pendingFault;
    if (!fault) return;
    this.pendingFault = undefined;
    this.faultCount += 1;
    const message =
      fault.error instanceof Error ? fault.error.message : String(fault.error);
    const same =
      this.errorInfo?.source === fault.source &&
      this.errorInfo.message === message;
    this.errorInfo = {
      source: fault.source,
      message,
      count: this.faultCount,
    };
    this.warn(`${fault.source} fault: ${message}`);
    this.announce(`Error: ${message}`);
    if (!same) {
      this.emit<WarBackToTopErrorDetail>('back-to-top-error', {
        source: fault.source,
        message,
        error: fault.error,
        recoverable: true,
      });
    }
  }

  /** Reports an external/handler fault into the error boundary so the button stays recoverable. */
  reportError(source: string, error: unknown): void {
    this.recordFault(source, error);
  }

  /** Clears the contained error state and re-renders; returns true when an error was cleared. */
  retry(): boolean {
    const had = this.errorInfo !== undefined;
    this.errorInfo = undefined;
    this.pendingFault = undefined;
    this.faultCount = 0;
    this.requestUpdate();
    return had;
  }

  /** Registers a rarely used feature; loads on first `loadFeature()` call when `lazy` is true. */
  registerFeature(name: string, loader: () => Promise<unknown>): void {
    this.features.set(name, { loader, state: 'idle', loads: 0 });
    this.syncFeatures();
    if (!this.lazy) void this.loadFeature(name);
  }

  /** Loads a registered feature once; concurrent calls share the promise. Resolves true when ready. */
  async loadFeature(name: string): Promise<boolean> {
    const feature = this.features.get(name);
    if (!feature) return false;
    if (feature.state === 'ready') return true;
    if (!feature.promise) {
      feature.state = 'loading';
      feature.loads += 1;
      this.syncFeatures();
      feature.promise = Promise.resolve()
        .then(() => feature.loader())
        .then((result) => {
          feature.result = result;
          feature.state = 'ready';
        })
        .catch((error: unknown) => {
          feature.state = 'failed';
          feature.promise = undefined;
          this.recordFault(`feature:${name}`, error);
        })
        .finally(() => this.syncFeatures());
    }
    await feature.promise;
    return (feature.state as WarBackToTopFeatureState) === 'ready';
  }

  /** Returns the loaded module/value for a feature, or `undefined` if not ready. */
  getFeatureResult(name: string): unknown {
    const feature = this.features.get(name);
    return feature?.state === 'ready' ? feature.result : undefined;
  }

  /** Metadata for all registered lazy features. */
  get featureList(): WarBackToTopFeature[] {
    return [...this.features].map(([name, feature]) => ({
      name,
      state: feature.state,
      loads: feature.loads,
    }));
  }

  private get hasLoadingFeature(): boolean {
    return Object.values(this.featureStates).includes('loading');
  }

  private syncFeatures(): void {
    this.featureStates = Object.fromEntries(
      [...this.features].map(([name, feature]) => [name, feature.state]),
    );
  }

  /** Recent `war-*` events in chronological order. Empty when test hooks are disabled. */
  get eventLog(): readonly WarBackToTopLogEntry[] {
    return this.log.entries;
  }

  /** Complete plain-object snapshot of the component's public state for tests and diagnostics. */
  getState(): WarBackToTopSnapshot {
    return {
      health: this.health,
      shown: this.shownState,
      reason: this.lastReason,
      label: this.label,
      position: this.position,
      mode: this.mode,
      size: this.size,
      scrollDirection: this.scrollDirection,
      badge: this.badge,
      progress: this.progress,
      ratio: this.ratio,
      disabled: this.disabled,
      loading: this.loading,
      invalid: this.invalid || this.invalidValue,
      partial: this.partial,
      paused: this.pausedState,
      animated: this.animated,
      tooltipOpen: this.tooltipOpen,
      confirming: this.confirming,
      summarised: this.badgeSummary_().summarised,
      compact: this.compact,
      partsReady: this.partsReady,
      connected: this.isConnected,
      locale: this.effectiveLocale,
      direction: this.direction,
      error: this.errorInfo,
      features: this.featureList,
      perf: this.perf,
    };
  }

  /**
   * Local-only diagnostics snapshot (timings, events, warnings and state).
   * Never sends data anywhere; warnings are collected only when diagnostics are enabled.
   */
  diagnostics(options: { emit?: boolean } = {}): WarBackToTopDiagnostics {
    const report: WarBackToTopDiagnostics = {
      perf: this.perf,
      events: this.log.entries,
      warnings: this.diagnosticsOn ? this.warnings.entries : [],
      state: this.getState(),
      localOnly: true,
      enabled: this.diagnosticsOn,
    };
    if (options.emit && this.diagnosticsOn)
      this.emit('back-to-top-diagnostics', report);
    return report;
  }

  private readonly handleFocusIn = (): void => {
    this.holdsFocus = true;
  };

  private readonly handleFocusOut = (): void => {
    this.holdsFocus = false;
  };

  private bindObservers(): void {
    if (!this.isConnected) {
      this.unbindObservers();
      return;
    }
    if (this.lazyParts && !this.partsReady) {
      if (!this.stopVisible) {
        this.stopVisible = observeBackToTopVisibility(this, (visible) => {
          if (visible) {
            this.partsReady = true;
            this.stopVisible?.();
            this.stopVisible = undefined;
          }
        });
        if (this.partsReady) {
          this.stopVisible?.();
          this.stopVisible = undefined;
        }
      }
    } else if (this.stopVisible) {
      this.stopVisible();
      this.stopVisible = undefined;
    }
    if (this.resizeMode === 'observe' || this.resizeMode === 'adapt') {
      if (!this.stopSize) {
        this.stopSize = observeBackToTopSize(this, (size) => {
          // Hidden containers report 0x0 and perform no work.
          if (size.width === 0 && size.height === 0) return;
          if (
            this.lastSize &&
            this.lastSize.width === size.width &&
            this.lastSize.height === size.height
          ) {
            return;
          }
          this.lastSize = size;
          this.compact =
            this.resizeMode === 'adapt' &&
            this.minSize > 0 &&
            size.width < this.minSize;
        });
      }
    } else if (this.stopSize) {
      this.stopSize();
      this.stopSize = undefined;
    }
  }

  private unbindObservers(): void {
    this.stopVisible?.();
    this.stopVisible = undefined;
    this.stopSize?.();
    this.stopSize = undefined;
  }

  /** Read-only: whether the button is currently shown. */
  get shown(): boolean {
    return this.shownState;
  }

  /** Read-only: why the button is shown or hidden. */
  get reason(): WarBackToTopReason {
    return this.lastReason;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('focusin', this.handleFocusIn);
    this.addEventListener('focusout', this.handleFocusOut);
    this.ownerDocument.addEventListener('keydown', this.handleShortcut);
    this.ownerDocument.addEventListener('war-route-change', this.handleRouteChange);
    this.ownerDocument.addEventListener('war-export-start', this.handleExportStart);
    this.ownerDocument.addEventListener('war-export-end', this.handleExportEnd);
    this.view?.addEventListener('popstate', this.handleRouteChange);
    this.setAttribute('data-state', this.shownState ? 'shown' : 'hidden');
    if (this.lazyParts) this.partsReady = false;
    this.bindObservers();
    if (this.hasUpdated) this.requestUpdate();
  }

  override click(): void {
    this.renderRoot.querySelector<HTMLElement>('[part=base]')?.click();
  }

  override focus(options?: FocusOptions): void {
    this.renderRoot.querySelector<HTMLElement>('[part=base]')?.focus(options);
  }

  /** Re-reads the container and the page geometry, for dynamic content. */
  refresh(): void {
    this.bind();
    this.evaluate();
  }

  /**
   * Scrolls to the `target` or the top of the tracked container. Resolves when
   * the scroll ends; it never rejects and never moves focus. A call during a
   * running scroll supersedes it.
   */
  scrollToTop(): Promise<WarBackToTopScrollResult> {
    return this.performScroll('api', 'up');
  }

  /** Scrolls to the end of the tracked container; same contract as `scrollToTop()`. */
  scrollToBottom(): Promise<WarBackToTopScrollResult> {
    return this.performScroll('api', 'down');
  }

  /** Shows the button regardless of the scroll position (sets `visible`). */
  show(): void {
    this.visible = true;
    this.evaluate();
  }

  /** Hides the button regardless of the scroll position (sets `visible`). */
  hide(): void {
    this.visible = false;
    this.evaluate();
  }

  /** Re-applies route-change behavior when a client router changes views. */
  notifyRouteChange(): void {
    this.handleRouteChange();
  }

  /** Scrolls to the next configured section, if one is available. */
  nextSection(): boolean {
    return this.moveSection('next');
  }

  /** Scrolls to the previous configured section, if one is available. */
  previousSection(): boolean {
    return this.moveSection('previous');
  }

  /** Marks the component as part of a host-driven export operation. */
  setExporting(exporting: boolean): void {
    this.exporting = exporting;
  }

  /** Returns a screen-reader-ready summary of the current scroll position. */
  get effectiveLocale(): string {
    const fixed = validLocale(this.fixedLocale);
    if (fixed) return fixed;
    return resolvedLocale(this.locale || this.getAttribute('lang'), this.localize.locale);
  }

  get direction(): 'ltr' | 'rtl' {
    const own = this.getAttribute('dir')?.trim().toLowerCase();
    const explicit = this.bidi !== 'auto' ? this.bidi : own;
    const inherited = inheritedDirection(this);
    return resolvedDirection(
      this.effectiveLocale,
      explicit,
      inherited ?? (this.locale ? undefined : this.localize.direction),
    );
  }

  /** Registers validated messages for one language; invalid entries are returned by key. */
  setMessages(locale: string, messages: Readonly<Record<string, unknown>>): Record<string, string[]> {
    const rejected = this.messages.register(locale, messages);
    this.requestUpdate();
    return rejected;
  }

  formatMessage(key: string, values: MessageValues = {}): string {
    return this.messages.format(key, this.effectiveLocale, values);
  }

  formatMessageTemplate(values: MessageValues = {}): string {
    if (!this.messageFormat) return '';
    return intlFormatMessage(this.messageFormat, this.effectiveLocale, values);
  }

  formatNumber(value: number, options: Intl.NumberFormatOptions = {}): string {
    try {
      const locale = this.numberingSystem
        ? new Intl.Locale(this.effectiveLocale, { numberingSystem: this.numberingSystem }).toString()
        : this.effectiveLocale;
      return intlFormatNumber(value, locale, { ...this.numberFormat, ...options });
    } catch {
      return String(value);
    }
  }

  formatDate(value: Date | number | string): string {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return formatWhen(date, {
      locale: this.effectiveLocale,
      dateFormat: (this.dateFormat ?? { dateStyle: 'medium' }) as Record<string, string | number | boolean>,
      calendar: this.calendar,
      timeZone: this.timeZone,
      numberingSystem: this.numberingSystem,
      relative: false,
      now: new Date(),
    });
  }

  formatRelative(value: number, unit: Intl.RelativeTimeFormatUnit = 'day'): string {
    try {
      return intlFormatRelativeTime(value, unit, this.effectiveLocale, { numeric: 'auto' });
    } catch {
      return String(value);
    }
  }

  formatMeasure(value: number): string {
    return formatMeasure(value, {
      locale: this.effectiveLocale,
      numberFormat: (this.numberFormat ?? {}) as Record<string, string | number | boolean>,
      numberingSystem: this.numberingSystem,
      currency: this.currency,
      unit: this.unit,
      unitSystem: this.unitSystem,
      long: false,
    });
  }

  pluralCategory(value: number): Intl.LDMLPluralRule {
    return pluralCategory(value, this.effectiveLocale);
  }

  localizeDigits(value: string): string {
    if (!this.numberingSystem) return value;
    const digits = Array.from({ length: 10 }, (_, index) =>
      intlFormatNumber(index, this.effectiveLocale, {
        useGrouping: false,
        numberingSystem: this.numberingSystem,
      }),
    );
    return value.replace(/[0-9]/g, (digit) => digits[Number(digit)] ?? digit);
  }

  sortLabels(values: readonly string[]): string[] {
    try {
      return [...values].sort(new Intl.Collator(this.effectiveLocale, this.collator).compare);
    } catch {
      return [...values].sort((left, right) => left.localeCompare(right));
    }
  }

  formatLabel(value: string): string {
    const shortened = this.abbreviate
      ? abbreviateLabel(value, this.maxChars, this.effectiveLocale)
      : value;
    return this.pseudoLocale === 'off'
      ? shortened
      : pseudoText(shortened, this.pseudoLocale, false);
  }

  directionForLabel(value: string): 'ltr' | 'rtl' {
    return this.bidi === 'auto'
      ? (labelDirection(value) ?? this.direction)
      : this.bidi;
  }

  normalizeInput(value: string): string {
    return normalizeDigits(value);
  }

  localizedLineHeight(): number {
    return this.lineHeight > 0 ? this.lineHeight : (scriptLineHeight(this.effectiveLocale) ?? 1.5);
  }

  arrowMove(key: string): 'previous' | 'next' | undefined {
    return arrowMove(key, this.direction);
  }

  /** Locale metadata for host applications; changing locale keeps focus and scroll state. */
  localeChange(previous: string): { locale: string; previous: string; direction: 'ltr' | 'rtl' } {
    return { locale: this.effectiveLocale, previous, direction: this.direction };
  }

  describe(): string {
    const top = this.currentPosition();
    const range = this.maxTop(this.tracked ?? null);
    return this.formatMessage('backToTopDescription', {
      position: this.formatNumber(top),
      percent: this.formatNumber(range > 0 ? Math.round((top / range) * 100) : 0),
    });
  }

  /** Returns a short text summary of the most recent visibility or scroll change. */
  describeChanges(): string {
    return this.changeSummary || this.formatMessage('backToTopNoRecentChanges');
  }

  /** Publishes a plain-text announcement to the component live region and host. */
  announce(message: string): void {
    const text = message.trim();
    if (!text) return;
    this.announcement = text;
    this.emit('announce', { message: text });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('focusin', this.handleFocusIn);
    this.removeEventListener('focusout', this.handleFocusOut);
    this.ownerDocument.removeEventListener('keydown', this.handleShortcut);
    this.ownerDocument.removeEventListener('war-route-change', this.handleRouteChange);
    this.ownerDocument.removeEventListener('war-export-start', this.handleExportStart);
    this.ownerDocument.removeEventListener('war-export-end', this.handleExportEnd);
    this.view?.removeEventListener('popstate', this.handleRouteChange);
    this.clearTimers();
    this.unbind?.();
    this.unbindObservers();
    this.active?.stop('removed');
  }

  protected override shouldUpdate(changed: PropertyValues<this>): boolean {
    if (!this.pausedState) {
      this.heldChanges.clear();
      return true;
    }
    for (const key of changed.keys()) this.heldChanges.set(key, true);
    return false;
  }

  protected override update(changed: PropertyValues<this>): void {
    const start = this.activeClock.now();
    try {
      super.update(changed);
    } catch (error) {
      this.recordFault('update', error);
    }
    const ms = Math.max(0, this.activeClock.now() - start);
    this.stats.renders += 1;
    this.stats.totalMs += ms;
    this.stats.lastMs = ms;
    this.stats.maxMs = Math.max(this.stats.maxMs, ms);
    if (ms > this.budget) this.stats.overBudget += 1;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('locale')) this.locale = validLocale(this.locale) ?? '';
    if (changed.has('bidi')) this.bidi = enumOr(this.bidi, BACK_TO_TOP_BIDI, 'auto');
    if (changed.has('pseudoLocale'))
      this.pseudoLocale = enumOr(this.pseudoLocale, BACK_TO_TOP_PSEUDO_LOCALES, 'off');
    if (changed.has('writingMode'))
      this.writingMode = enumOr(this.writingMode, BACK_TO_TOP_WRITING_MODES, 'horizontal-tb');
    if (changed.has('maxChars'))
      this.maxChars = Number.isFinite(this.maxChars) ? Math.max(2, Math.min(80, Math.trunc(this.maxChars))) : 24;
    if (changed.has('tone') && this.tone !== undefined)
      this.tone = enumOr(this.tone, WAR_TONES, undefined);
    if (changed.has('appearance') && this.appearance !== undefined)
      this.appearance = enumOr(this.appearance, WAR_APPEARANCES, undefined);
    if (changed.has('size')) this.size = enumOr(this.size, WAR_SIZES, 'md');
    if (changed.has('shape'))
      this.shape = enumOr(this.shape, WAR_SHAPES, 'circle');
    if (changed.has('viewportMode'))
      this.viewportMode = enumOr(this.viewportMode, VIEWPORT_MODES, 'layout');
    if (changed.has('transition'))
      this.transition = enumOr(this.transition, TRANSITIONS, 'fade');
    if (changed.has('scrollDirection'))
      this.scrollDirection = enumOr(this.scrollDirection, DIRECTIONS, 'up');
    if (changed.has('hashMode'))
      this.hashMode = enumOr(this.hashMode, HASH_MODES, 'keep');
    if (changed.has('hashHistory'))
      this.hashHistory = enumOr(this.hashHistory, HASH_HISTORIES, 'replace');
    if (changed.has('restoreScroll'))
      this.restoreScroll = enumOr(this.restoreScroll, RESTORE_MODES, 'auto');
    if (changed.has('dynamicHeight'))
      this.dynamicHeight = enumOr(this.dynamicHeight, DYNAMIC_HEIGHTS, 'fixed');
    if (changed.has('easing')) this.easing = normalizeEasing(this.easing);
    if (changed.has('position'))
      this.position = enumOr(this.position, POSITIONS, 'bottom-end');
    if (changed.has('mode')) this.mode = enumOr(this.mode, MODES, 'fixed');
    if (changed.has('icon')) this.icon = enumOr(this.icon, ICONS, 'arrow');
    if (changed.has('elevation'))
      this.elevation = Math.round(clamp(this.elevation, 0, 5, 0));
    if (changed.has('tooltipDelayMs'))
      this.tooltipDelayMs = clamp(this.tooltipDelayMs, 0, 5000, 500);
    if (changed.has('maxPoints')) {
      const limit = Number(this.maxPoints);
      this.maxPoints = Number.isFinite(limit) && limit > 0 ? Math.trunc(limit) : 0;
    }
    if (changed.has('sampling')) {
      const resolved = enumOr(this.sampling, BACK_TO_TOP_SAMPLING_METHODS, 'cap');
      if (resolved !== this.sampling)
        this.warn(`invalid sampling "${String(this.sampling)}" fell back to "cap".`);
      this.sampling = resolved;
    }
    if (changed.has('resizeMode')) {
      const resolved = enumOr(this.resizeMode, BACK_TO_TOP_RESIZE_MODES, 'none');
      if (resolved !== this.resizeMode)
        this.warn(`invalid resizeMode "${String(this.resizeMode)}" fell back to "none".`);
      this.resizeMode = resolved;
    }
    if (changed.has('minSize')) {
      const min = Number(this.minSize);
      this.minSize = Number.isFinite(min) && min > 0 ? min : 0;
    }
    if (changed.has('lazyParts')) {
      if (!this.lazyParts) this.partsReady = true;
      else if (this.isConnected && !this.stopVisible) this.partsReady = false;
    }
    if (changed.has('badge')) {
      const raw = this.badge;
      this.invalidValue = isInvalidBackToTopValue(raw);
      const max = this.maxPoints > 0 ? Number.MAX_SAFE_INTEGER : 9999;
      this.badge = clamp(raw, 0, max, 0);
    }
    if (changed.has('announceLevel'))
      this.announceLevel = enumOr(this.announceLevel, ANNOUNCE_LEVELS, 'polite');
    if (changed.has('motion')) this.motion = enumOr(this.motion, MOTIONS, 'auto');

    if (changed.has('theme')) this.theme = enumOr(this.theme, BACK_TO_TOP_THEMES, 'auto');
    if (changed.has('density')) this.density = enumOr(this.density, BACK_TO_TOP_DENSITIES, 'comfortable');
    if (changed.has('colorScale')) this.colorScale = enumOr(this.colorScale, BACK_TO_TOP_COLOR_SCALES, 'accessible');
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (!this.unbind || changed.has('container') || changed.has('showOnJump')) {
      this.bind();
    }
    if (
      changed.has('lazyParts') ||
      changed.has('resizeMode') ||
      changed.has('minSize')
    ) {
      this.bindObservers();
    }
    if (this.animated) this.removeAttribute('data-animate');
    else this.setAttribute('data-animate', 'off');
    this.toggleAttribute('data-compact', this.compact);
    if (changed.has('avoid'))
      this.avoider.watch(this.ownerDocument, this.avoid ?? '', this);
    if (changed.has('tooltip') && !this.tooltip?.trim()) this.closeTooltip();
    if (changed.has('disabled') && this.disabled) this.confirming = false;
    this.toggleAttribute('data-exporting', this.exporting);
    if (this.touchTargets) this.removeAttribute('data-touch-targets');
    else this.setAttribute('data-touch-targets', 'off');
    if (this.confirming && !this.confirmationWasOpen) {
      this.confirmationWasOpen = true;
      queueMicrotask(() => {
        this.renderRoot.querySelector<HTMLElement>('[part=confirm]')?.focus();
      });
    } else if (!this.confirming && this.confirmationWasOpen) {
      this.confirmationWasOpen = false;
      queueMicrotask(() => this.renderRoot.querySelector<HTMLElement>('[part=base]')?.focus());
    }

    this.syncVisualState();
    this.applyNonce();

    const locale = this.effectiveLocale;
    const direction = this.direction;
    if (this.lastLocale !== locale) {
      void this.messages.load(locale).then(() => this.requestUpdate());
      if (this.lastLocale && this.lastLocale !== locale) {
        this.emit('locale-change', {
          locale,
          previous: this.lastLocale,
          direction,
        } satisfies WarBackToTopLocaleChangeDetail);
      }
      this.lastLocale = locale;
    }
    if (this.lastDirection !== direction) {
      this.lastDirection = direction;
      this.setAttribute('data-direction', direction);
    }
    if (changed.has('lineHeight')) {
      if (this.lineHeight > 0)
        this.style.setProperty('--war-back-to-top-line-height', String(this.localizedLineHeight()));
      else this.style.removeProperty('--war-back-to-top-line-height');
    }
    if (changed.has('writingMode')) {
      if (this.writingMode !== 'horizontal-tb')
        this.style.setProperty('--war-back-to-top-writing-mode', this.writingMode);
      else this.style.removeProperty('--war-back-to-top-writing-mode');
    }
    if (changed.size > 0) this.evaluate();
  }

  private syncVisualState(): void {
    const state = this.loading
      ? 'loading'
      : this.disabled
        ? 'disabled'
        : this.sections && this.queryAll(this.sections).length === 0
          ? 'empty'
          : this.shown
            ? 'shown'
            : 'hidden';
    this.setAttribute('data-visual-state', state);
  }

  private readonly handlePointerEnter = (): void => {
    this.setAttribute('data-visual-state', 'hovered');
    this.openTooltip();
  };

  private readonly handlePointerLeave = (): void => {
    this.closeTooltip();
    this.syncVisualState();
  };

  private readonly handleVisualFocus = (): void => {
    this.setAttribute('data-visual-state', 'focused');
    if (this.showOnFocus) this.openTooltip();
  };

  private readonly handleVisualBlur = (): void => {
    this.closeTooltip();
    this.syncVisualState();
  };

  private applyNonce(): void {
    const declarations = [
      this.edgeOffset ? `--war-back-to-top-edge: ${this.edgeOffset};` : '',
      this.layerValue ? `--war-back-to-top-layer: ${this.layerValue};` : '',
      this.lift ? `--war-back-to-top-lift: ${this.lift}px;` : '',
    ].filter(Boolean);
    if (!this.nonce && declarations.length === 0) {
      this.instanceStyle?.remove();
      this.instanceStyle = undefined;
      return;
    }
    if (!this.instanceStyle) {
      this.instanceStyle = this.ownerDocument.createElement('style');
      this.instanceStyle.dataset.warBackToTopInstance = '';
      if (this.nonce) this.instanceStyle.nonce = this.nonce;
      this.renderRoot.append(this.instanceStyle);
    }
    if (this.nonce) this.instanceStyle.nonce = this.nonce;
    else this.instanceStyle.removeAttribute('nonce');
    this.instanceStyle.textContent = declarations.length
      ? `:host { ${declarations.join(' ')} }`
      : '';
  }

  /** Mirrors placement settings (and the responsive rules for the current width) onto the host. */
  private syncLayout(): void {
    const width = this.view?.innerWidth ?? 0;
    const rule = resolveResponsive(parseRules(this.responsive), width);
    this.ruleHidden = rule.hidden;
    this.setAttribute('data-size', rule.size ?? this.size);
    this.setAttribute('data-position', rule.position ?? this.position);
    if (this.safeArea) this.removeAttribute('data-safe-area');
    else this.setAttribute('data-safe-area', 'off');
    const edge =
      typeof this.offset === 'number' && Number.isFinite(this.offset)
        ? `${clamp(this.offset, 0, 1000)}px`
        : undefined;
    this.edgeOffset = edge;
    const layer =
      typeof this.zIndex === 'number' && Number.isFinite(this.zIndex)
        ? Math.trunc(this.zIndex)
        : undefined;
    if (layer !== undefined) {
      this.layerValue = String(layer);
      this.layerSet = true;
    } else if (this.layerSet) {
      this.layerValue = undefined;
      this.layerSet = false;
    }
    this.toggleAttribute('data-lift', this.lift !== 0);
    this.applyNonce();
  }

  /** Vertical edge the button hugs, or null when it is centred on the side. */
  private get edge(): 'top' | 'bottom' | null {
    const position = this.getAttribute('data-position') ?? this.position;
    if (position.startsWith('top')) return 'top';
    if (position.startsWith('bottom')) return 'bottom';
    return null;
  }

  private avoidLift(): number {
    const edge = this.edge;
    const view = this.view;
    const base = this.renderRoot.querySelector('[part=base]');
    if (!edge || !view || !base || this.mode === 'inline' || !this.avoid)
      return 0;
    const others = this.avoider
      .elements(this.ownerDocument, this.avoid)
      .filter((el) => el !== this && !this.contains(el) && !this.isHidden(el))
      .map((el) => el.getBoundingClientRect());
    const height =
      this.ownerDocument.documentElement.clientHeight || view.innerHeight;
    const shift = avoidShift(
      edge,
      base.getBoundingClientRect(),
      others,
      height,
    );
    return edge === 'bottom' ? shift : -shift;
  }

  private trackProgress(top: number, range: number): void {
    if (!this.progress && !this.showPercent) return;
    const ratio = progressRatio(top, range);
    if (ratio !== this.ratio) this.ratio = ratio;
    const percent = Math.round(ratio * 100);
    const mark = milestoneFor(percent);
    const quiet = this.ruleHidden || this.visible === false;
    if (
      mark > this.milestone &&
      this.showPercent &&
      this.announceMilestones &&
      !quiet
    ) {
      this.announcement = this.formatMessage('readingProgress', {
        percent: this.formatNumber(mark),
      });
    }
    this.milestone = mark;
  }

  private get view(): Window | null {
    return this.ownerDocument.defaultView;
  }

  private get reducedMotion(): boolean {
    return (
      !this.animated ||
      this.motion === 'reduce' ||
      (this.motion === 'auto' &&
        this.view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ===
          true)
    );
  }

  /** `null` is the window, `undefined` a container that cannot be found. */
  private resolveContainer(): Element | null | undefined {
    const value = this.container;
    if (value instanceof Element) return value.isConnected ? value : undefined;
    const selector = typeof value === 'string' ? value.trim() : '';
    if (selector === '' || selector === 'window') return null;
    const root = this.getRootNode() as Document | ShadowRoot;
    try {
      return (
        root.querySelector?.(selector) ??
        this.ownerDocument.querySelector(selector) ??
        undefined
      );
    } catch {
      return undefined;
    }
  }

  private queryAll(selector: string | undefined): Element[] {
    if (!selector?.trim()) return [];
    try {
      return [...this.ownerDocument.querySelectorAll(selector)];
    } catch {
      return [];
    }
  }

  private bind(): void {
    this.unbind?.();
    const view = this.view;
    if (!view || !this.isConnected) return;
    const target = this.resolveContainer();
    this.tracked = target;
    this.tracker.reset();
    const doc = this.ownerDocument;
    const schedule = (): void => this.schedule();
    const onKey = (event: KeyboardEvent): void => this.handleKey(event);
    const scrollEmitter: EventTarget = target ?? view;
    scrollEmitter.addEventListener('scroll', schedule, { passive: true });
    view.addEventListener('resize', schedule);
    view.addEventListener('load', this.handleLoad);
    view.addEventListener('popstate', this.handleRestore);
    view.addEventListener('pageshow', this.handleRestore);
    view.visualViewport?.addEventListener('resize', schedule);
    doc.addEventListener('keydown', onKey);
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(schedule);
      observer.observe(target ?? doc.documentElement);
      if (!target && doc.body) observer.observe(doc.body);
    }
    this.unbind = () => {
      scrollEmitter.removeEventListener('scroll', schedule);
      view.removeEventListener('resize', schedule);
      view.removeEventListener('load', this.handleLoad);
      view.removeEventListener('popstate', this.handleRestore);
      view.removeEventListener('pageshow', this.handleRestore);
      view.visualViewport?.removeEventListener('resize', schedule);
      doc.removeEventListener('keydown', onKey);
      observer?.disconnect();
      if (this.frame !== undefined) view.cancelAnimationFrame?.(this.frame);
      this.frame = undefined;
      if (this.delayTimer !== undefined) {
        this.activeClock.clearTimeout(this.delayTimer);
        this.delayTimer = undefined;
      }
      this.avoider.stop();
      this.disposables.delete(this.unbind as () => void);
      this.unbind = undefined;
    };
    this.disposables.add(this.unbind);
    this.avoider.watch(doc, this.avoid ?? '', this);
  }

  private readonly handleLoad = (): void => {
    if (this.tracked === undefined) this.refresh();
  };

  /** Back/forward navigation: the browser restores its own position, so stop fighting it. */
  private readonly handleRestore = (): void => {
    if (this.restoreScroll === 'off') return;
    this.active?.stop('interrupted');
    this.tracker.reset();
    this.schedule();
  };

  private schedule(): void {
    if (this.pausedState || this.frame !== undefined) return;
    const view = this.view;
    if (!view) return;
    const run = (): void => {
      this.frame = undefined;
      this.evaluate();
    };
    this.frame =
      typeof view.requestAnimationFrame === 'function'
        ? view.requestAnimationFrame(run)
        : setTimeout(run, 16);
  }

  private handleKey(event: KeyboardEvent): void {
    const active = this.shadowRoot?.activeElement;
    if (this.sections && active?.matches('[part=previous-section], [part=next-section]') &&
      (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      const move = arrowMove(event.key, this.direction);
      if (move) {
        event.preventDefault();
        this.renderRoot.querySelector<HTMLElement>(
          move === 'next' ? '[part=next-section]' : '[part=previous-section]',
        )?.focus();
        return;
      }
    }
    if (
      !this.showOnJump ||
      event.defaultPrevented ||
      event.altKey ||
      event.metaKey ||
      !(JUMP_KEYS[this.scrollDirection] as readonly string[]).includes(
        event.key,
      )
    ) {
      return;
    }
    const origin = event.composedPath()[0];
    if (origin instanceof HTMLElement) {
      if (
        origin.isContentEditable ||
        /^(input|textarea|select)$/i.test(origin.localName)
      )
        return;
      if (this.tracked && !this.tracked.contains(origin)) return;
    }
    this.jumped = true;
    this.schedule();
  }

  private metrics(): Metrics | undefined {
    const target = this.tracked;
    if (target === undefined) return undefined;
    if (target) {
      const rect = target.getBoundingClientRect();
      return {
        top: target.scrollTop,
        scrollHeight: target.scrollHeight,
        client: target.clientHeight,
        viewportTop: rect.top,
        viewportBottom: rect.bottom,
      };
    }
    const view = this.view;
    const root = this.ownerDocument.documentElement;
    const layout = root.clientHeight || view?.innerHeight || 0;
    this.stableHeight = Math.max(this.stableHeight, layout);
    const visual = view?.visualViewport?.height || layout;
    const client =
      this.viewportMode === 'visual'
        ? visual
        : this.viewportMode === 'stable'
          ? this.stableHeight
          : layout;
    return {
      top: Math.max(view?.scrollY ?? 0, root.scrollTop),
      scrollHeight: root.scrollHeight,
      client,
      viewportTop: 0,
      viewportBottom: client,
    };
  }

  private evaluate(skipDelay = false): void {
    if (!this.isConnected || this.pausedState) return;
    this.syncLayout();
    const m = this.metrics();
    const range = m ? Math.max(0, m.scrollHeight - m.client) : 0;
    const top = m
      ? clamp(m.top, 0, range > 0 ? range : Number.MAX_SAFE_INTEGER)
      : 0;
    const position = top;
    const away =
      this.scrollDirection === 'down' && m ? range - position : position;
    const direction = this.tracker.update(
      away,
      clamp(this.upTolerancePx, 0, 200, 8),
    );
    if (away <= 0) this.jumped = false;
    this.trackProgress(m ? position : 0, range);

    let overlap = 0;
    const footer = m ? this.queryAll(this.avoidFooter)[0] : undefined;
    if (m && footer) {
      const offset = clamp(this.footerOffsetPx, 0, 1000, 16);
      const footerTop = footer.getBoundingClientRect().top;
      if (footerTop < m.viewportBottom)
        overlap = m.viewportBottom - footerTop + offset;
    }
    const sections = this.showIn?.trim()
      ? this.queryAll(this.showIn)
      : undefined;
    const behavior = enumOr(this.footerBehavior, FOOTER_BEHAVIORS, 'lift');
    const { want, reason } = decide({
      containerMissing: !m,
      manual: this.visible,
      top: away,
      scrollHeight: m?.scrollHeight ?? 0,
      client: m?.client ?? 0,
      thresholdPx: thresholdPx(this.threshold, range),
      showOnUp: this.showOnUp,
      direction,
      minPageRatio: clamp(this.minPageRatio, 0, 50, 0),
      hideForFooter: overlap > 0 && behavior === 'hide',
      inSection:
        m && sections
          ? sections.some((section) => {
              const rect = section.getBoundingClientRect();
              return rect.bottom > m.viewportTop && rect.top < m.viewportBottom;
            })
          : undefined,
      jumped: this.showOnJump && this.jumped,
      hiddenByRule: this.ruleHidden,
    });
    const footerLift =
      behavior === 'lift' && this.edge === 'bottom' ? Math.round(overlap) : 0;
    const avoided = this.avoidLift();
    const lift = avoided < 0 ? avoided : Math.max(footerLift, avoided);
    if (lift !== this.lift) this.lift = lift;

    if (this.delayTimer !== undefined) {
      this.activeClock.clearTimeout(this.delayTimer);
      this.delayTimer = undefined;
    }
    if (want === this.shownState) {
      this.lastReason = reason;
      return;
    }
    const delay = clamp(this.delayMs, 0, 10_000, 0);
    if (want && delay > 0 && reason !== 'manual' && !skipDelay) {
      this.delayTimer = this.activeClock.setTimeout(() => {
        this.delayTimer = undefined;
        this.evaluate(true);
      }, delay);
      return;
    }
    this.shownState = want;
    this.lastReason = reason;
    this.changeSummary = this.formatMessage(
      want ? 'backToTopShown' : 'backToTopHidden',
    );
    this.setAttribute('data-state', want ? 'shown' : 'hidden');
    this.syncVisualState();
    this.emit<WarBackToTopVisibilityDetail>('visibility-change', {
      visible: want,
      reason,
      position,
    });
  }

  private readTop(el: Element | null): number {
    return el
      ? el.scrollTop
      : Math.max(
          this.view?.scrollY ?? 0,
          this.ownerDocument.documentElement.scrollTop,
        );
  }

  private maxTop(el: Element | null): number {
    if (el) return Math.max(0, el.scrollHeight - el.clientHeight);
    const root = this.ownerDocument.documentElement;
    return Math.max(
      0,
      root.scrollHeight - (root.clientHeight || this.view?.innerHeight || 0),
    );
  }

  private scroller(el: Element | null, to: () => number): MotionScroller {
    return {
      read: () => this.readTop(el),
      write: (top, behavior) => {
        const options = { top, behavior };
        if (!el) this.view?.scrollTo?.(options);
        else if (typeof el.scrollTo === 'function') el.scrollTo(options);
        else el.scrollTop = top;
      },
      target: to,
    };
  }

  private isHidden(el: Element): boolean {
    for (let node: Element | null = el; node; node = node.parentElement) {
      if (
        node.hasAttribute('hidden') ||
        this.view?.getComputedStyle(node).display === 'none'
      ) {
        return true;
      }
    }
    return false;
  }

  /** A connected, visible element, or `null` (missing or hidden). */
  private resolveElement(value: unknown): Element | null {
    const el =
      value instanceof Element
        ? value
        : typeof value === 'string'
          ? this.queryAll(value)[0]
          : undefined;
    return el?.isConnected && !this.isHidden(el) ? el : null;
  }

  /** The scrolled region first, then (with `scroll-ancestors`) every scrolled ancestor, window last. */
  private buildScrollers(
    container: Element | null,
    direction: WarBackToTopDirection,
    target: Element | null,
  ): MotionScroller[] {
    const main = (): number => this.readTop(container);
    const frameTop = (): number => container?.getBoundingClientRect().top ?? 0;
    const offset = clamp(this.offsetPx, -10_000, 10_000, 0);
    const scrollers = [
      this.scroller(container, () => {
        if (direction === 'down') return this.maxTop(container);
        if (!target) return 0;
        const delta = target.getBoundingClientRect().top - frameTop() - offset;
        return clamp(main() + delta, 0, this.maxTop(container));
      }),
    ];
    if (this.scrollAncestors && direction === 'up' && !target && container) {
      let node: Element | null = container;
      while (node) {
        const parent: Element | null =
          node.parentElement ?? (node.getRootNode() as ShadowRoot).host ?? null;
        if (
          parent &&
          parent.scrollTop > 0 &&
          /auto|scroll|overlay/.test(
            this.view?.getComputedStyle(parent).overflowY ?? '',
          )
        ) {
          scrollers.push(this.scroller(parent, () => 0));
        }
        node = parent;
      }
      if (this.readTop(null) > 0) scrollers.push(this.scroller(null, () => 0));
    }
    return scrollers;
  }

  private performScroll(
    trigger: 'user' | 'api',
    direction: WarBackToTopDirection,
  ): Promise<WarBackToTopScrollResult> {
    const outcome = (
      status: WarBackToTopScrollStatus,
      top: number,
    ): WarBackToTopScrollResult => ({ status, top, trigger });
    if (this.isConnected && !this.unbind) this.bind();
    const container = this.tracked;
    const view = this.view;
    if (container === undefined || !view || !this.isConnected)
      return Promise.resolve(outcome('unavailable', 0));
    let target: Element | null = null;
    if (direction === 'up' && this.target) {
      target = this.resolveElement(this.target);
      if (!target)
        return Promise.resolve(outcome('unavailable', this.readTop(container)));
    }
    const scrollers = this.buildScrollers(container, direction, target);
    const main = scrollers[0]!;
    const behavior = this.reducedMotion
      ? 'auto'
      : enumOr(this.scrollBehavior, SCROLL_BEHAVIORS, 'smooth');
    const follow = this.dynamicHeight === 'follow';
    let duration = this.adaptiveDuration
      ? adaptiveDuration(
          Math.abs(main.target() - main.read()),
          this.speedPxPerMs,
          this.minDurationMs,
          this.maxDurationMs,
        )
      : clamp(this.durationMs, 0, 10_000, 0);
    if (follow && duration === 0) duration = FOLLOW_DURATION_MS;
    const animate = behavior === 'smooth' && duration > 0;
    const top = Math.round(main.target());
    if (
      !this.emit<WarBackToTopScrollDetail>(
        'scroll-to-top',
        {
          behavior,
          container,
          trigger,
          direction,
          top,
          target,
          durationMs: animate ? duration : 0,
        },
        { cancelable: true },
      )
    ) {
      return Promise.resolve(outcome('canceled', main.read()));
    }
    this.active?.stop('superseded');

    let done: Promise<WarBackToTopScrollStatus> = Promise.resolve('completed');
    if (behavior === 'smooth') {
      if (!animate)
        for (const s of scrollers) s.write(Math.round(s.target()), 'smooth');
      const motion = startMotion(
        view,
        scrollers,
        animate
          ? {
              kind: 'animate',
              durationMs: duration,
              ease: easingFunction(this.easing),
              follow,
            }
          : { kind: 'native' },
        this.interruptible,
      );
      this.active = motion;
      done = motion.done.finally(() => {
        if (this.active === motion) this.active = undefined;
      });
    } else {
      for (const s of scrollers) s.write(Math.round(s.target()), 'auto');
    }
    if (trigger === 'user') {
      this.returnFocus(
        this.resolveElement(this.focusTarget) ??
          container ??
          this.ownerDocument.body,
      );
    }
    return done.then((status) => {
      const result = outcome(status, main.read());
      if (status === 'completed') {
        this.changeSummary = this.formatMessage('backToTopScrollSummary', {
          position: result.top,
        });
      }
      this.emit<WarBackToTopScrollResult>('scroll-end', result);
      if (status === 'completed' && trigger === 'user') this.applyHash(target);
      return result;
    });
  }

  /** Optionally tidies the URL hash with the History API (no jump, router state kept). */
  private applyHash(target: Element | null): void {
    const view = this.view;
    if (!view || this.hashMode === 'keep') return;
    try {
      const { location, history } = view;
      let next = '';
      if (this.hashMode === 'set') {
        if (!target?.id) return;
        next = `#${encodeURIComponent(target.id)}`;
      }
      if (location.hash === next) return;
      const url = `${location.pathname}${location.search}${next}`;
      if (this.hashHistory === 'push')
        history.pushState(history.state, '', url);
      else history.replaceState(history.state, '', url);
    } catch {
      // Sandboxed or restricted documents may refuse history changes.
    }
  }

  /** The button hides after use: hand focus back to the scrolled region. */
  private returnFocus(region: Element | null): void {
    const base = this.renderRoot.querySelector('[part=base]');
    if (!region || this.shadowRoot?.activeElement !== base) return;
    const hadTabindex = region.hasAttribute('tabindex');
    if (!hadTabindex) {
      region.setAttribute('tabindex', '-1');
      region.addEventListener(
        'blur',
        () => region.removeAttribute('tabindex'),
        { once: true },
      );
    }
    (region as HTMLElement).focus({ preventScroll: true });
  }

  private readonly handleClick = (): void => {
    if (this.disabled || this.loading) return;
    this.emit('click', { direction: this.scrollDirection, position: this.currentPosition() });
    if (this.badge > 0 && this.badgeTarget && this.scrollToBadgeTarget()) {
      this.emitInteraction('badge', 'click', this.scrollDirection);
      return;
    }
    if (this.confirm && !this.confirming) {
      this.confirming = true;
      return;
    }
    this.confirming = false;
    this.emitInteraction('scroll', 'click', this.scrollDirection);
    void this.performScroll('user', this.scrollDirection);
  };

  private readonly handleShortcut = (event: KeyboardEvent): void => {
    const shortcut = this.shortcut?.trim();
    if (!shortcut || this.disabled || this.loading || !this.matchesShortcut(event, shortcut)) return;
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        target.closest('input, textarea, select, [contenteditable="true"], [role="textbox"]'))
    ) return;
    event.preventDefault();
    if (this.confirm) {
      this.confirming = true;
      return;
    }
    this.emitInteraction('scroll', 'shortcut', this.scrollDirection);
    void this.performScroll('user', this.scrollDirection);
  };

  private readonly handleRouteChange = (): void => {
    if (!this.resetOnRoute || this.disabled || this.loading) return;
    this.visible = undefined;
    this.confirming = false;
    this.sectionIndex = -1;
    this.evaluate();
    queueMicrotask(() => void this.scrollToTop());
  };

  private readonly handleExportStart = (): void => this.setExporting(true);
  private readonly handleExportEnd = (): void => this.setExporting(false);

  private currentPosition(): number {
    return Math.round(
      this.tracked === undefined ? this.view?.scrollY ?? 0 : this.readTop(this.tracked),
    );
  }

  private emitInteraction(
    action: WarBackToTopInteractionDetail['action'],
    source: WarBackToTopInteractionDetail['source'],
    direction: WarBackToTopDirection,
  ): void {
    this.emit<WarBackToTopInteractionDetail>('interaction', {
      action,
      source,
      direction,
      position: this.currentPosition(),
      badgeCount: this.badge,
    });
  }

  private matchesShortcut(event: KeyboardEvent, shortcut: string): boolean {
    const keys = shortcut.toLowerCase().split('+').map((part) => part.trim());
    const key = keys.at(-1);
    if (!key || event.key.toLowerCase() !== key) return false;
    return (
      event.ctrlKey === keys.includes('ctrl') &&
      event.metaKey === (keys.includes('meta') || keys.includes('cmd')) &&
      event.altKey === keys.includes('alt') &&
      event.shiftKey === keys.includes('shift')
    );
  }

  private moveSection(direction: 'next' | 'previous'): boolean {
    let sections: Element[] = [];
    try {
      sections = [...this.ownerDocument.querySelectorAll(this.sections ?? '')].filter(
        (section) =>
          !section.hasAttribute('hidden') &&
          section.getAttribute('aria-hidden') !== 'true' &&
          !section.closest('[hidden], [aria-hidden="true"]'),
      );
    } catch {
      return false;
    }
    if (sections.length === 0) return false;
    const index =
      this.sectionIndex < 0
        ? direction === 'next'
          ? 0
          : sections.length - 1
        : (this.sectionIndex + (direction === 'next' ? 1 : -1) + sections.length) % sections.length;
    const target = sections[index];
    if (!target) return false;
    this.sectionIndex = index;
    this.requestUpdate();
    try {
      (target as HTMLElement).scrollIntoView?.({
        behavior: this.reducedMotion ? 'auto' : this.scrollBehavior,
        block: 'start',
      });
      this.emit<WarBackToTopSectionDetail>('section-change', {
        direction,
        index,
        target,
      });
      this.emitInteraction(
        direction === 'next' ? 'section-next' : 'section-previous',
        'click',
        'down',
      );
      return true;
    } catch {
      return false;
    }
  }

  private scrollToBadgeTarget(): boolean {
    try {
      const target = this.resolveElement(this.badgeTarget);
      if (!target) return false;
      (target as HTMLElement).scrollIntoView?.({
        behavior: this.reducedMotion ? 'auto' : this.scrollBehavior,
        block: 'start',
      });
      this.emit('badge-activate', { count: this.badge, target });
      return true;
    } catch {
      return false;
    }
  }

  private openTooltip = (): void => {
    if ((!this.tooltip?.trim() && !this.hasSlottedTooltip()) || this.disabled || this.loading) return;
    if (this.tooltipTimer !== undefined) this.activeClock.clearTimeout(this.tooltipTimer);
    this.tooltipTimer = this.activeClock.setTimeout(() => {
      this.tooltipTimer = undefined;
      this.tooltipOpen = true;
    }, this.tooltipDelayMs);
  };

  private hasSlottedTooltip(): boolean {
    const slot = this.renderRoot.querySelector<HTMLSlotElement>('slot[name="tooltip"]');
    return slot ? slot.assignedNodes().length > 0 : false;
  }

  private closeTooltip = (): void => {
    if (this.tooltipTimer !== undefined) this.activeClock.clearTimeout(this.tooltipTimer);
    this.tooltipTimer = undefined;
    this.tooltipOpen = false;
  };

  private readonly handleFocus = (): void => {
    if (this.showOnFocus) this.openTooltip();
  };

  private readonly keepTooltipOpen = (): void => {
    if (this.tooltipTimer !== undefined) this.activeClock.clearTimeout(this.tooltipTimer);
    this.tooltipTimer = undefined;
    this.tooltipOpen = true;
  };

  private readonly handleEscape = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;
    if (this.confirming) {
      event.preventDefault();
      this.handleCancel();
      return;
    }
    if (this.tooltipOpen || this.tooltipTimer !== undefined) {
      event.preventDefault();
      this.closeTooltip();
    }
  };

  private readonly handleConfirm = (): void => {
    if (this.disabled || this.loading) return;
    this.confirming = false;
    this.emitInteraction('scroll', 'click', this.scrollDirection);
    void this.performScroll('user', this.scrollDirection);
  };

  private readonly handleCancel = (): void => {
    this.confirming = false;
  };

  override render() {
    const slottedLabel = Array.from(
      this.renderRoot.querySelector<HTMLSlotElement>('slot[name="label"]')?.assignedNodes() ?? [],
    ).map((node) => node.textContent ?? '').join(' ').trim();
    const baseName =
      this.label.trim() ||
      this.getAttribute('aria-label')?.trim() ||
      this.getAttribute('title')?.trim() ||
      slottedLabel ||
      this.formatMessage(
        this.scrollDirection === 'down' ? 'backToBottom' : 'backToTop',
      );
    const badgeSummary = this.badge > 0 ? this.badgeSummary_() : undefined;
    const badgeDisplay =
      this.badge > 0
        ? badgeSummary?.summarised
          ? badgeSummary.text
          : this.badge > 99
            ? `${this.formatNumber(99)}+`
            : this.formatNumber(this.badge)
        : '';
    const badgeDescription =
      this.badge > 0
        ? badgeSummary?.summarised
          ? `${this.formatMessage('backToTopNewItems', { count: badgeSummary.text })} (${badgeSummary.hidden} summarised)`
          : this.formatMessage('backToTopNewItems', {
              count: this.formatNumber(this.badge),
            })
        : '';
    const name = badgeDescription ? `${baseName}, ${badgeDescription}` : baseName;
    const labelledBy = this.getAttribute('aria-labelledby')?.trim();
    const describedBy = [
      this.getAttribute('aria-describedby')?.trim(),
      this.tooltip?.trim() ? this.instanceTooltipId : undefined,
      `${this.instanceTooltipId}-description`,
    ].filter(Boolean).join(' ');
    const sectionCount = this.sections ? this.queryAll(this.sections).length : 0;
    const sectionPosition = this.sectionIndex >= 0 ? this.sectionIndex + 1 : undefined;
    const description = this.textAlternative?.trim() || this.describe();
    const text = (this.showLabel || this.expandOnHover) && !this.compact;
    const percent = Math.round(this.ratio * 100);
    const iconless = this.icon === 'none' && this.showLabel && !this.compact;
    const arrow =
      this.icon === 'chevron' ? 'M6 15l6-6 6 6' : 'M12 19V5M5 12l7-7 7 7';
    const heavyReady = !this.lazyParts || this.partsReady;
    const health = this.health;
    const stateMessage =
      health === 'error'
        ? `Error: ${this.errorInfo?.message ?? 'Unexpected error'}`
        : health === 'invalid'
          ? this.invalidMessage.trim() || 'Invalid value; check scroll settings.'
          : health === 'partial'
            ? 'Showing partial scroll data.'
            : health === 'empty' && this.emptyMessage.trim()
              ? this.emptyMessage.trim()
              : '';
    return html`<button
        part="base"
        data-testid=${ifDefined(this.testId('base'))}
        type="button"
        dir=${this.direction}
        aria-label=${ifDefined(labelledBy ? undefined : name)}
        aria-labelledby=${ifDefined(labelledBy)}
        aria-describedby=${describedBy}
        aria-invalid=${this.invalid || this.invalidValue ? 'true' : nothing}
        aria-busy=${this.loading ? 'true' : 'false'}
        aria-controls=${ifDefined(this.tooltip?.trim() ? this.instanceTooltipId : undefined)}
        aria-expanded=${this.tooltip?.trim() ? String(this.tooltipOpen) : nothing}
        ?disabled=${this.disabled || this.loading}
        @pointerenter=${this.handlePointerEnter}
        @pointerleave=${this.handlePointerLeave}
        @focus=${this.handleVisualFocus}
        @blur=${this.handleVisualBlur}
        @click=${this.handleClick}
        @keydown=${this.handleEscape}
      >
        <span part="content" data-testid=${ifDefined(this.testId('content'))}><slot name="content"></slot></span>
        ${this.loading ? html`<span part="spinner" data-testid=${ifDefined(this.testId('spinner'))} aria-hidden="true"></span>` : nothing}
        ${
          this.progress && heavyReady
            ? html`<svg part="ring" data-testid=${ifDefined(this.testId('ring'))} viewBox="0 0 36 36" aria-hidden="true">
                <circle class="track" cx="18" cy="18" r="17" />
                <circle
                  class="bar"
                  cx="18"
                  cy="18"
                  r="17"
                  pathLength="100"
                  stroke-dashoffset=${100 - this.ratio * 100}
                />
              </svg>`
            : nothing
        }
        ${
          this.showPercent
            ? html`<span part="percent" data-testid=${ifDefined(this.testId('percent'))} aria-hidden="true">${percent}%</span>`
            : iconless
              ? nothing
              : html`<span part="icon" data-testid=${ifDefined(this.testId('icon'))} aria-hidden="true"
                  ><slot
                    ><svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d=${arrow} /></svg></slot
                ></span>`
        }
        ${
          text
            ? html`<span part="label" data-testid=${ifDefined(this.testId('label'))} aria-hidden="true" dir=${this.bidi === 'auto' ? 'auto' : this.direction}><slot name="label" @slotchange=${() => this.requestUpdate()}>${this.formatLabel(name)}</slot></span>`
            : nothing
        }
        ${this.badge > 0
          ? html`<span part="badge" data-testid=${ifDefined(this.testId('badge'))} aria-hidden="true" dir="ltr">${badgeDisplay}</span>`
          : nothing}
      </button>
      ${this.tooltip && heavyReady ? html`<span
        part="tooltip"
        data-testid=${ifDefined(this.testId('tooltip'))}
        id=${this.instanceTooltipId}
        role="tooltip"
        @pointerenter=${this.keepTooltipOpen}
        @pointerleave=${this.closeTooltip}
        ?hidden=${!this.tooltipOpen}
      ><slot name="tooltip">${this.tooltip}</slot></span>` : nothing}
      <span part="description" id="${this.instanceTooltipId}-description" class="sr">${description}</span>
      ${this.confirming
        ? html`<div part="confirmation" data-testid=${ifDefined(this.testId('confirmation'))} role="alertdialog" aria-modal="false" aria-labelledby="${this.instanceTooltipId}-confirm">
            <p id="${this.instanceTooltipId}-confirm">${this.confirmMessage || this.formatMessage('backToTopConfirm')}</p>
            <div>
              <button part="confirm" data-testid=${ifDefined(this.testId('confirm'))} type="button" @click=${this.handleConfirm}>${this.formatMessage('backToTopContinue')}</button>
              <button part="cancel" data-testid=${ifDefined(this.testId('cancel'))} type="button" @click=${this.handleCancel}>${this.formatMessage('backToTopCancel')}</button>
            </div>
          </div>`
        : nothing}
      ${this.sections && heavyReady
        ? html`<div part="section-controls" data-testid=${ifDefined(this.testId('sectionControls'))} role="group" aria-label=${this.formatMessage('backToTopSectionNavigation')} ?hidden=${!this.shown}>
            <button part="previous-section" data-testid=${ifDefined(this.testId('previousSection'))} type="button" aria-posinset=${ifDefined(sectionPosition)} aria-setsize=${ifDefined(sectionCount || undefined)} @click=${() => this.previousSection()}>${this.formatMessage('backToTopPreviousSection')}</button>
            <button part="next-section" data-testid=${ifDefined(this.testId('nextSection'))} type="button" aria-posinset=${ifDefined(sectionPosition)} aria-setsize=${ifDefined(sectionCount || undefined)} @click=${() => this.nextSection()}>${this.formatMessage('backToTopNextSection')}</button>
          </div>`
        : nothing}
      ${this.hasLoadingFeature
        ? html`<span part="feature-placeholder" data-testid=${ifDefined(this.testId('featurePlaceholder'))} role="status" aria-live="polite">Loading feature…</span>`
        : nothing}
      ${stateMessage
        ? html`<span part="state-message" data-testid=${ifDefined(this.testId('stateMessage'))} role=${health === 'error' ? 'alert' : 'status'}>${stateMessage}</span>`
        : nothing}
      ${health === 'error'
        ? html`<button part="retry" data-testid=${ifDefined(this.testId('retry'))} type="button" @click=${() => this.retry()}>Retry</button>`
        : nothing}
      <span part="empty" data-testid=${ifDefined(this.testId('empty'))}><slot name="empty">${this.emptyMessage || nothing}</slot></span>
      <span part="status" data-testid=${ifDefined(this.testId('status'))} class="sr" role="status" aria-live=${this.announceLevel}
        >${this.loading
          ? this.formatMessage('backToTopLoading')
          : stateMessage || this.announcement || (this.showPercent && !this.announceMilestones ? '' : this.changeSummary)}</span
      >`;
  }
}

defineWarElement('back-to-top', WarBackToTop);
