import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { badgeStylesBase } from './badge-styles-base.js';
import { badgeStylesStates } from './badge-styles-states.js';
import { badgeStylesModes } from './badge-styles-modes.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { Messages, formatMessage, validateMessage, type Message } from '@warlockcode/warui-core';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { resolveDirection, resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import type * as Flip from './features/flip.js';
import type * as Clear from './features/clear.js';
import type * as Aggregate from './features/aggregate.js';
import { WAR_APPEARANCES, WAR_TONES, clamp, enumOr, type WarAppearance } from '../../base/variants.js';

import { BADGE_DENSITIES, BADGE_STATES, BADGE_THEMES, inheritedDensity, resolveBadgeTheme, type WarBadgeDensity, type WarBadgeState, type WarBadgeTheme } from './badge-theme.js';
import { BADGE_BIDI, BADGE_PSEUDO, BADGE_WRITING_MODES, BadgeText, arrowMove, formatMeasure, formatWhen, inheritedDirection, labelDirection, localizeDigits, parseDate, pseudoText, validLocale, type WarBadgeBidi, type WarBadgePseudo, type WarBadgeWritingMode } from './badge-locale.js';

import { DEFAULT_RENDER_BUDGET_MS, RingLog, WAR_BADGE_REFERENCE_STATES, isInvalidCount, observeSize, observeVisibility, sharedObserverStats, summariseCount, systemClock, type WarBadgeClock, type WarBadgeReferenceState, type WarBadgeFeature, type WarBadgeFeatureState, type WarBadgeHealth } from './reliability.js';
import { en as badgeEnglish } from '@warlockcode/warui-core/i18n/messages/badge';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import { applyUpdateData, measureUpdate } from '../../base/reliability-kit.js';
import { syncStateAttributes } from '../../base/states.js';
import { BADGE_SIZES, NUMERIC_TEXT, BADGE_SHAPES, BADGE_RIBBONS, BADGE_RIBBON_STYLES, BADGE_OVERLAPS, BADGE_HOSTS, MAX_Z_INDEX, MAX_ELEVATION, MAX_PULSE_COUNT, DEFAULT_PULSE_COUNT, MIN_CONTRAST, BADGE_CLEAR_ON, DEFAULT_MAX, MAX_COUNT, DEFAULT_TOOLTIP_DELAY, MAX_TOOLTIP_DELAY, MAX_TOOLTIP_LENGTH, MAX_COLUMN, ANNOUNCE_DELAY, MOTIONS, TEXT_ALTERNATIVES, ANNOUNCE_LEVELS, ANNOUNCE_DELAY_MS, MAX_LISTED_CHANGES, BADGE_KEYMAP, EVENT_LOG_SIZE, NUMERIC, DEFAULT_MAX_CHARS, MAX_CHARS_LIMIT, POP_MS, ELLIPSIS, WAR_BADGE_ICONS, STATUSES, STATUS_NAMES } from './badge-constants.js';
import { type WarBadgeMotion, type WarBadgeTextAlternative, type WarBadgeAnnounceLevel, type WarBadgeErrorState, type WarBadgeErrorDetail, type WarBadgeLogEntry, type WarBadgePerf, type WarBadgeSnapshot, type WarBadgeDiagnostics, type ChangeSnapshot, type WarBadgeIcon, type WarBadgeTrend, type WarBadgeItem, type WarBadgeItemState, type ContentInfo, type WarBadgeVariant, type WarBadgeShape, type WarBadgeStatus, type WarBadgeRibbon, type WarBadgeRibbonStyle, type WarBadgePlacement, type WarBadgeOverlap, type WarBadgeHost, type WarBadgeClearOn, type WarBadgeChangeReason, type WarBadgeChangeDetail, type WarBadgeClickDetail, type WarBadgeDismissDetail, type WarBadgeInteractionDetail } from './badge-types.js';
import { parseCount, truncate, formatCount } from './badge-count.js';
import { isThenable, isAsyncIterable, isSubscribable, isAsyncSource } from './badge-source.js';
import { safeHref, readSeen, writeSeen, parseOffset } from './badge-storage.js';
import { isValidColor, isValidGradient, contrastRatio, colorStops, parseCustomSize } from './badge-color.js';
import { BadgeBaseRender } from './badge-base-render.js';
import { getBadgeHost } from './badge-host.js';

registerMessages('badge', 'en', badgeEnglish);

export {
  type WarBadgeBidi,
  type WarBadgeLocaleChangeDetail,
  type WarBadgePseudo,
  type WarBadgeWritingMode,
} from './badge-locale.js';

export {
  BADGE_DENSITIES,
  BADGE_PARTS,
  BADGE_STATES,
  BADGE_THEMES,
  type WarBadgeDensity,
  type WarBadgePart,
  type WarBadgeState,
  type WarBadgeTheme,
} from './badge-theme.js';

/**
 * Small status or count indicator whose meaning never depends on colour alone.
 * @tag war-badge
 * @attr {WarBadgeVariant} variant - Colour: `primary | success | warning | danger | info | neutral`; invalid values fall back to `neutral`.
 * @attr {string} size - `sm | md | lg` or a custom pixel size such as `28` or `28px` (8 to 96); invalid values fall back to `md`.
 * @attr {WarAppearance} appearance - `filled | outlined | soft`; invalid values fall back to `filled`.
 * @attr {WarBadgeShape} shape - `circle | rounded | pill`; invalid values fall back to `pill`. The badge is never narrower than it is tall and grows with its text.
 * @attr {WarBadgeStatus} status - `online | busy | away | error | offline`; maps to a colour, a glyph and a text. Unknown values are ignored.
 * @attr {boolean} pulse - Draw attention with a limited pulse; shown as a static ring under reduced motion and in print.
 * @attr {number} pulse-count - Number of pulses (1 to 10, default 3). The animation never loops forever.
 * @attr {boolean} ring - Separate the badge from its host with a ring.
 * @attr {string} ring-color - Custom ring colour; invalid colours are ignored.
 * @attr {string} color - Custom colour or gradient; invalid values are ignored. A contrast below 4.5:1 sets `data-contrast-warning`.
 * @attr {string} foreground - Custom text colour used with `color`.
 * @attr {number} elevation - Shadow strength from 0 to 2; invalid values fall back to 0.
 * @attr {string} icon - Short glyph shown before the text; hidden from assistive technology.
 * @attr {string} text - Visible text.
 * @attr {WarBadgeRibbon} ribbon - Pins the badge to a card corner: `top-start | top-end | bottom-start | bottom-end`. The host needs a positioned ancestor.
 * @attr {WarBadgeRibbonStyle} ribbon-style - `ribbon | corner`; invalid values fall back to `ribbon`.
 * @attr {WarBadgePlacement} placement - Anchors the badge to a corner of its host (`top-start | top-end | bottom-start | bottom-end`); the badge overlaps the corner by half its size. The host needs a positioned ancestor. Invalid values are ignored. `ribbon`, `fixed`, `standalone` and `inline` take precedence.
 * @attr {WarBadgeOverlap} overlap - `rectangular | circular`; circular moves the badge onto the arc of a round host. Invalid values fall back to `rectangular`.
 * @attr {boolean} standalone - Inline pill without a host (text, lists); placement is ignored and spacing comes from tokens.
 * @attr {WarBadgeHost} host - `interactive | static`; with `interactive` (default) a placed badge lets clicks and touches reach its host, with `static` it receives them itself.
 * @attr {boolean} bordered - Separates the badge from its host (an avatar or image) with a ring; also kept in print.
 * @attr {boolean} inline - Lays the badge out at the end of a tab or menu label with a token gap; it truncates before the label does.
 * @attr {string} offset-x - Inward shift from the anchor corner on the inline axis: a number (px), `px` or `%` of the host; invalid values are ignored.
 * @attr {string} offset-y - Inward shift from the anchor corner on the block axis; same format as `offset-x`.
 * @attr {boolean} auto-flip - Moves the badge inside the host on an axis when its overhang would leave the viewport (updated on scroll and resize).
 * @attr {boolean} secondary - Second badge on the same host: stacks inward from the primary badge along the block axis. Needs `placement`.
 * @attr {number} z-index - Layer of a placed or fixed badge (integer from 0 to 1000); defaults to the `--war-z-base` token.
 * @attr {boolean} clip - Lets an ancestor with `overflow` other than `visible` clip the overhang. Off by default: then the badge moves inside the host when an ancestor would clip it (`data-contained`).
 * @attr {WarBadgePlacement} fixed - Pins the badge to a viewport corner with safe-area insets (`position: fixed`). Invalid values are ignored.
 * @attr {string} label - Accessible name read instead of the visible content; keeps visually minimal badges available to assistive technology.
 * @attr {WarBadgeTheme} theme - `light | dark | auto | high-contrast`. Sets `data-war-theme` on the host so the colour tokens switch in pure CSS (no flicker). `auto` (default) follows the nearest `data-war-theme` region, then the system. Invalid values mean `auto`.
 * @attr {WarBadgeDensity} density - `compact | comfortable | spacious`; changes padding and gap, never the minimum size. Without it the badge inherits the nearest `data-war-density` region.
 * @attr {boolean} selected - Selected state; reflected as `:state(selected)` and spoken.
 * @attr {boolean} loading - Loading state; sets `aria-busy`.
 * @attr {boolean} live - Announce changes politely (`role="status"`). Off by default. With `value`, updates are coalesced: only the settled value is announced, after a short pause.
 * @attr {string} href - Makes the badge a link. `javascript:`, `data:` and `vbscript:` URLs are rejected.
 * @attr {string} target - Link target context.
 * @attr {string} rel - Link relationship; `noopener` is added for `_blank`.
 * @attr {boolean} clickable - Makes the badge a button (without `href`).
 * @attr {boolean} disabled - Disabled state: uses the disabled colours, is spoken, and clickable and dismissible controls ignore activation.
 * @attr {boolean} dismissible - Adds a close button. Activating it (or pressing Delete/Backspace inside the badge) fires a cancelable `war-dismiss`, then hides the badge (`dismissed`).
 * @attr {boolean} dismissed - Hidden after a dismissal; `restore()` or removing the attribute brings the badge back.
 * @attr {string} dismiss-label - Accessible name of the close button (default `Dismiss`).
 * @attr {number} value - Counter value, an integer from 0 to `max`. Shown as the text. Invalid values are ignored; larger values are clamped and shown as `max+`. Changes made by the host emit no event.
 * @attr {number} max - Upper bound of `value` (1 to 1000000000, default 99).
 * @attr {boolean} hide-zero - Hides the badge while `value` is 0.
 * @attr {number|string} count - Display count; invalid, `null` and negative values show nothing / 0, larger than `max` shows `99+`. Ignored while `text` or `value` is set.
 * @attr {boolean} dot - Shows only a dot; the accessible name is `label` or `New`.
 * @attr {boolean} show-zero - Shows a zero `count` instead of nothing.
 * @attr {string} format - `cap | compact | locale`; invalid values fall back to `cap`.
 * @attr {string} locale - BCP 47 tag used by `format="locale"`; defaults to the page language.
 * @attr {boolean} animate - Pops when the shown count changes; instant under reduced motion, rapid changes are coalesced.
 * @attr {boolean} hide-when-empty - Hides the badge (keeping its space) when there is nothing to show; `"false"` turns it off.
 * @attr {number} max-chars - Longest content in characters before an ellipsis (1 to 64, default 12); the title holds the full value.
 * @attr {string} suffix - Unit appended to a count, such as `%`; supply a translated string.
 * @attr {string} delta - Change marker: a number, or `auto` for the difference from the previous count.
 * @attr {string} fallback - Shown when an async `value` fails; default an en dash.
 * @attr {string} dir - `ltr | rtl | auto`. Mirrors the layout, corner placement and number format; `auto` follows the first strong letter of the text. Without it the direction is inherited from the nearest ancestor `dir`, then the locale or the page.
 * @attr {string} numbering-system - Digits to display, such as `arab` or `deva`; data and events stay plain numbers.
 * @attr {string} currency - ISO 4217 code; the count is shown as money in the locale's form (spoken with the full currency name).
 * @attr {string} unit - Intl unit such as `kilometer` or `percent`; localised and spoken in full.
 * @attr {string} unit-system - `metric | imperial`; converts known units to that system.
 * @attr {string|number} date - Timestamp or ISO date shown when the badge has no text, value or count.
 * @attr {boolean} relative-date - Shows `date` relative to now ("yesterday").
 * @attr {string} calendar - Calendar of `date`, such as `islamic` or `buddhist`; unsupported values fall back to the locale calendar.
 * @attr {string} time-zone - IANA time zone of `date`; invalid values fall back.
 * @attr {string} bidi - `auto | ltr | rtl`; direction of the text, detected per label with `auto`.
 * @attr {boolean} isolate - Isolates the text from the surrounding direction (default true; `"false"` turns it off).
 * @attr {boolean} abbreviate - Shortens text longer than `max-chars` to locale-cased initials instead of an ellipsis.
 * @attr {string} pseudo-locale - `off | expand | mirror | full`; layout test mode that lengthens and mirrors text and marks untranslated strings. Never spoken.
 * @attr {string} writing-mode - `horizontal-tb | vertical-rl | vertical-lr | sideways-rl | sideways-lr`.
 * @attr {number} line-height - Line height of the text (0.5 to 4); defaults to a taller value for scripts that need it.
 * @prop {Record<string, Record<string, unknown>>} messages - Message catalogs by language, replacing built-in texts. Invalid templates are skipped.
 * @prop {Intl.NumberFormatOptions} numberFormat - Options of the number format (compact notation, digits). Implies locale formatting.
 * @prop {Intl.DateTimeFormatOptions} dateFormat - Options of the date format.
 * @prop {Intl.CollatorOptions} collator - Options of `sortLabels()`.
 * @prop {Intl.PluralRulesOptions} pluralRules - Options of `pluralCategory()`.
 * @prop {Message} messageFormat - Plural or select template (argument `count`) that names the badge when it has no `label`.
 * @fires {CustomEvent<WarBadgeLocaleChangeDetail>} war-locale-change - The language or direction changed; state and focus are kept.
 * @prop {WarBadgeValue} value - Besides a number, accepts a promise, async iterable or observable of counts; shows `…` and `aria-busy` until the first value.
 * @fires {CustomEvent<{error:unknown}>} war-error - The async `value` source failed; the detail is the error.
 * @csspart suffix - Unit of the count.
 * @csspart delta - Change marker.
 * @attr {WarBadgeClearOn} clear-on - Marks the count as read: `none | click | focus | visible`. `click` and `focus` react to the host (the parent element), `visible` to the badge entering the viewport. Invalid values fall back to `none`.
 * @attr {string} tooltip - Details shown in a tooltip (`role="tooltip"`, linked by `aria-describedby`, at most 500 characters). Makes the badge focusable. Shown on hover (after `tooltip-delay`) and on focus, dismissed with Escape, kept open while hovered. Touch devices show it on focus only.
 * @attr {boolean} show-on-focus - Show the tooltip when the badge gains keyboard focus (default true; remove the attribute or set the `showOnFocus` property to `false` to open it with Enter or Space only).
 * @attr {WarBadgeTextAlternative} text-alternative - `sr | visible | hidden`; the full state (name, kind, status, anchor) as text: visually hidden but linked by description (default), shown, or not rendered.
 * @attr {boolean} announce - Announce content changes through one polite live region. Off by default.
 * @attr {WarBadgeAnnounceLevel} announce-level - `off | concise | verbose`; concise announces the name, verbose the full description. Bursts are grouped into one message.
 * @attr {WarBadgeMotion} motion - `auto | reduce | full`; auto follows the system preference, the others override it.
 * @attr {boolean} touch-targets - Enlarges the focusable badge to a finger-sized target (2.75rem, `--war-badge-touch-size`).
 * @attr {boolean} forced-preview - Previews the forced-colours styling without changing the system setting.
 * @attr {number} tooltip-delay - Hover delay in milliseconds (0 to 5000, default 300).
 * @attr {string} aggregate - Selector of a group container: `value` becomes the sum of the `value` of the `war-badge` elements inside it that have no `aggregate` themselves (so nested groups are not counted twice). Updates automatically when children change or are removed.
 * @attr {number} column - Reserves a fixed inline size of that many characters (1 to 40) so badges in list or tree rows line up at the inline end.
 * @attr {string} persist-key - Remembers the cleared count in `localStorage` under this key and subtracts it from `value` when the page loads again. Storage is optional; failures are ignored. Nothing leaves the device.
 * @fires {CustomEvent<WarBadgeClickDetail>} war-click - Cancelable, before a link or button badge activates.
 * @fires {CustomEvent<WarBadgeChangeDetail>} war-change - The count changed through `increment()`, `decrement()`, `reset()`, `clear()`, `aggregate` or a restore. Counts set through `count` or an async `value` emit it with reason `display` and `{ count, display, full }`.
 * @fires {CustomEvent<WarBadgeDismissDetail>} war-dismiss - Cancelable, before the badge is hidden.
 * @fires {CustomEvent<WarBadgeInteractionDetail>} war-interaction - Plain report of a user interaction (`click`, `dismiss`, `restore`, `clear`, `tooltip`) for the host's own measurement. The library sends nothing anywhere. Order for one click: `war-click`, `war-interaction`, then `war-change` when `clear-on="click"` clears the count.
 * @fires war-announce - A message was sent to the live region (`detail.message`).
 * @fires war-key-action - A mapped key was handled (`detail.key`, `detail.action`).
 * @slot - Visible text.
 * @slot icon - Leading icon.
 * @slot tooltip - Custom tooltip content shown on hover and focus (Escape dismisses it); replaces the `title` tooltip.
 * @slot empty - Content shown instead of the dot when the badge has no text or icon.
 * @csspart base - Badge container.
 * @csspart control - Link or button of a clickable badge.
 * @csspart dismiss - Close button.
 * @csspart tooltip - Tooltip bubble (the `tooltip` attribute or the `tooltip` slot).
 * @csspart status - Status glyph.
 * @csspart icon - Icon wrapper.
 * @csspart label - Text wrapper.
 * @csspart count - Wraps numeric text only (for example `3`, `99+`).
 * @csspart dot - Mark drawn when the badge has no text, icon or empty slot.
 * @csspart tooltip-content - Text of the `tooltip` attribute bubble.
 * @csspart empty - Wrapper of the `empty` slot.
 * @state hovered - The pointer is over the badge.
 * @state focused - Focus is inside the badge.
 * @state selected - `selected` is set.
 * @state disabled - `disabled` is set.
 * @state loading - `loading` is set.
 * @state empty - The badge has no text, icon or status.
 * @cssprop --war-badge-border-width - Border width (default `--war-border-width`).
 * @cssprop --war-badge-radius - Corner radius (default `--war-radius-md`; pill and circle use `--war-radius-full`).
 * @cssprop --war-badge-padding-inline - Inline padding (default `--war-space-sm`, changed by density).
 * @cssprop --war-badge-gap - Space between icon, status and text (default `--war-space-xs`).
 * @cssprop --war-badge-font-family - Font family (default `--war-font-family`).
 * @cssprop --war-badge-font-size - Font size (default follows `size`).
 * @cssprop --war-badge-font-weight - Font weight (default `--war-font-weight-semibold`).
 * @cssprop --war-badge-numeric - `font-variant-numeric` of the text (default `tabular-nums`).
 * @cssprop --war-badge-shadow - Elevation shadow; overrides `elevation`.
 * @cssprop --war-badge-background - Custom background.
 * @cssprop --war-badge-foreground - Custom text colour.
 * @cssprop --war-badge-border - Custom border colour.
 * @cssprop --war-badge-ring-width - Ring width (default twice the border width).
 * @cssprop --war-badge-ring-color - Ring colour (default the surface colour).
 * @cssprop --war-badge-pulse-duration - Duration of one pulse (default four times `--war-duration-slow`).
 * @cssprop --war-badge-max-inline-size - Width at which the text is truncated.
 * @cssprop --war-badge-overlap - Inward overlap of a placed badge (default `0%`, `14.64%` for circular hosts).
 * @cssprop --war-badge-z-index - Layer of a placed or fixed badge (default `--war-z-base`).
 * @cssprop --war-badge-offset-x - Inward inline offset (set by `offset-x`).
 * @cssprop --war-badge-offset-y - Inward block offset (set by `offset-y`).
 */
export class WarBadge extends BadgeBaseRender {
  static development = false;
  /**
   * Stable `data-testid` attributes and the event log. Set to `false` in
   * production bundles to remove them; names and roles never depend on them.
   */
  static testHooks = true;
  /** Turns the local diagnostics on (`diagnostics()`); also on in development mode. */
  static diagnosticsEnabled = false;
  static override properties = {
    variant: { reflect: true },
    size: { reflect: true },
    appearance: { reflect: true },
    shape: { reflect: true },
    status: { reflect: true },
    pulse: { type: Boolean, reflect: true },
    pulseCount: { type: Number, attribute: 'pulse-count', reflect: true },
    ring: { type: Boolean, reflect: true },
    ringColor: { attribute: 'ring-color', reflect: true },
    color: { reflect: true },
    foreground: { reflect: true },
    elevation: { type: Number, reflect: true },
    icon: { reflect: true },
    text: { reflect: true },
    ribbon: { reflect: true },
    ribbonStyle: { attribute: 'ribbon-style', reflect: true },
    placement: { reflect: true },
    overlap: { reflect: true },
    standalone: { type: Boolean, reflect: true },
    host: { reflect: true },
    bordered: { type: Boolean, reflect: true },
    inline: { type: Boolean, reflect: true },
    offsetX: { attribute: 'offset-x', reflect: true },
    offsetY: { attribute: 'offset-y', reflect: true },
    autoFlip: { type: Boolean, attribute: 'auto-flip', reflect: true },
    secondary: { type: Boolean, reflect: true },
    zIndex: { type: Number, attribute: 'z-index', reflect: true },
    clip: { type: Boolean, reflect: true },
    fixed: { reflect: true },
    label: { reflect: true },
    live: { type: Boolean, reflect: true },
    theme: { reflect: true },
    density: { reflect: true },
    selected: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    href: { reflect: true },
    target: { reflect: true },
    rel: { reflect: true },
    clickable: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    dismissible: { type: Boolean, reflect: true },
    dismissed: { type: Boolean, reflect: true },
    dismissLabel: { attribute: 'dismiss-label', reflect: true },
    value: { type: Number, reflect: true },
    max: { type: Number, reflect: true },
    count: { reflect: false },
    dot: { type: Boolean, reflect: true },
    showZero: { type: Boolean, attribute: 'show-zero', reflect: true },
    format: { reflect: true },
    locale: { reflect: false },
    numberingSystem: { attribute: 'numbering-system', reflect: false },
    currency: { reflect: false },
    unit: { reflect: false },
    unitSystem: { attribute: 'unit-system', reflect: false },
    date: { reflect: false },
    relativeDate: { type: Boolean, attribute: 'relative-date', reflect: false },
    calendar: { reflect: false },
    timeZone: { attribute: 'time-zone', reflect: false },
    bidi: { reflect: false },
    isolate: {
      attribute: 'isolate',
      converter: {
        fromAttribute: (value: string | null) =>
          value !== null && value !== 'false',
      },
    },
    abbreviate: { type: Boolean, reflect: false },
    pseudoLocale: { attribute: 'pseudo-locale', reflect: false },
    writingMode: { attribute: 'writing-mode', reflect: false },
    lineHeight: { type: Number, attribute: 'line-height', reflect: false },
    messages: { attribute: false },
    items: { attribute: false },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    collator: { attribute: false },
    pluralRules: { attribute: false },
    messageFormat: { attribute: false },
    animateChanges: { type: Boolean, attribute: 'animate', reflect: true },
    hideWhenEmpty: {
      attribute: 'hide-when-empty',
      converter: {
        fromAttribute: (value: string | null) =>
          value !== null && value !== 'false',
      },
    },
    maxChars: { type: Number, attribute: 'max-chars' },
    suffix: { reflect: false },
    delta: { reflect: false },
    fallback: { reflect: false },
    asyncStatus: { state: true },
    resolved: { state: true },
    hideZero: { type: Boolean, attribute: 'hide-zero', reflect: true },
    clearOn: { attribute: 'clear-on', reflect: true },
    tooltip: { reflect: true },
    tooltipDelay: { type: Number, attribute: 'tooltip-delay', reflect: true },
    aggregate: { reflect: true },
    column: { reflect: true },
    persistKey: { attribute: 'persist-key', reflect: true },
    announced: { state: true },
    showOnFocus: { type: Boolean, attribute: 'show-on-focus', reflect: true },
    textAlternative: { attribute: 'text-alternative', reflect: true },
    announce: { type: Boolean, reflect: true },
    announceLevel: { attribute: 'announce-level', reflect: true },
    motion: { reflect: true },
    touchTargets: { type: Boolean, attribute: 'touch-targets', reflect: true },
    forcedPreview: {
      type: Boolean,
      attribute: 'forced-preview',
      reflect: true,
    },
    changeSummary: { state: true },
    announcement: { state: true },
    tooltipOpen: { state: true },
    slottedText: { state: true },
    slottedIcon: { state: true },
    slottedTooltip: { state: true },
    slottedEmpty: { state: true },
    renderBudget: { type: Number, attribute: 'render-budget' },
    maxPoints: { type: Number, attribute: 'max-points', reflect: true },
    sampling: { reflect: true },
    paused: { type: Boolean, reflect: true },
    lazy: { type: Boolean, reflect: true },
    lazyParts: { type: Boolean, attribute: 'lazy-parts', reflect: true },
    resizeMode: { attribute: 'resize-mode', reflect: true },
    minSize: { type: Number, attribute: 'min-size', reflect: true },
    fixedLocale: { attribute: 'fixed-locale', reflect: true },
    emptyText: { attribute: 'empty-text' },
    invalidContent: { attribute: 'invalid-content' },
    clock: { attribute: false },
    formatter: { attribute: false },
    focusReturn: { attribute: false },
    errorInfo: { state: true },
    compact: { state: true },
    partsReady: { state: true },
    featureStates: { state: true },
  };

  /** Loaded when one of their properties is set; `badge/full` loads all. */
  static override features = defineFeatures({
    aggregate: {
      props: { aggregate: undefined },
      load: () => import('./features/aggregate.js'),
    },
    clear: {
      props: { clearOn: 'none' },
      load: () => import('./features/clear.js'),
    },
    flip: {
      props: { autoFlip: false },
      load: () => import('./features/flip.js'),
    },
  });

  static override styles: CSSResultGroup = [
    WarElement.styles,
    badgeStylesBase,
    badgeStylesStates,
    badgeStylesModes,
  ];

  declare variant: WarBadgeVariant;
  declare size: string | number;
  declare appearance: WarAppearance;
  declare shape: WarBadgeShape;
  declare status: WarBadgeStatus | undefined;
  declare pulse: boolean;
  declare pulseCount: number;
  declare ring: boolean;
  declare ringColor: string | undefined;
  declare color: string | undefined;
  declare foreground: string | undefined;
  declare elevation: number;
  declare icon: string;
  declare text: string;
  declare ribbon: WarBadgeRibbon | undefined;
  declare ribbonStyle: WarBadgeRibbonStyle;
  declare placement: WarBadgePlacement | undefined;
  declare overlap: WarBadgeOverlap;
  declare standalone: boolean;
  declare host: WarBadgeHost;
  declare bordered: boolean;
  declare inline: boolean;
  declare offsetX: string | number | undefined;
  declare offsetY: string | number | undefined;
  declare autoFlip: boolean;
  declare secondary: boolean;
  declare zIndex: number | undefined;
  declare clip: boolean;
  declare fixed: WarBadgePlacement | undefined;
  declare label: string;
  declare live: boolean;
  declare theme: WarBadgeTheme | undefined;
  declare density: WarBadgeDensity | undefined;
  declare selected: boolean;
  declare loading: boolean;
  declare href: string | undefined;
  declare target: string | undefined;
  declare rel: string | undefined;
  declare clickable: boolean;
  declare disabled: boolean;
  declare dismissible: boolean;
  declare dismissed: boolean;
  declare dismissLabel: string;
  declare value: number | undefined;
  declare max: number;
  declare count: unknown;
  declare dot: boolean;
  declare showZero: boolean;
  declare format: string;
  declare locale: string | undefined;
  declare numberingSystem: string;
  declare currency: string;
  declare unit: string;
  declare unitSystem: string;
  declare date: string | number | undefined;
  declare relativeDate: boolean;
  declare calendar: string;
  declare timeZone: string;
  declare bidi: WarBadgeBidi;
  declare isolate: boolean;
  declare abbreviate: boolean;
  declare pseudoLocale: WarBadgePseudo;
  declare writingMode: WarBadgeWritingMode;
  declare lineHeight: number;
  declare messages: Record<string, Record<string, unknown>> | undefined;
  declare numberFormat: Record<string, string | number | boolean> | undefined;
  declare dateFormat: Record<string, string | number | boolean> | undefined;
  declare collator: Record<string, string | number | boolean> | undefined;
  declare pluralRules: Intl.PluralRulesOptions | undefined;
  declare messageFormat: Message | undefined;
  /** Property of the `animate` attribute (`Element.animate` is taken by the DOM). */
  declare animateChanges: boolean;
  declare hideWhenEmpty: boolean;
  declare maxChars: number;
  declare suffix: string | undefined;
  declare delta: unknown;
  declare fallback: string;
  declare private asyncStatus: 'idle' | 'loading' | 'ready' | 'error';
  declare private resolved: unknown;
  declare hideZero: boolean;
  declare clearOn: WarBadgeClearOn;
  declare tooltip: string;
  declare tooltipDelay: number;
  declare aggregate: string | undefined;
  declare column: string | number | undefined;
  declare persistKey: string | undefined;
  declare private announced: string;
  declare showOnFocus: boolean;
  declare textAlternative: WarBadgeTextAlternative;
  declare announce: boolean;
  declare announceLevel: WarBadgeAnnounceLevel;
  declare motion: WarBadgeMotion;
  declare touchTargets: boolean;
  declare forcedPreview: boolean;
  /** Summary produced by the last `describeChanges()` call. */
  declare changeSummary: string;
  declare private announcement: string;
  declare private tooltipOpen: boolean;
  declare private slottedText: string;
  declare private slottedIcon: boolean;
  declare private slottedTooltip: boolean;
  declare private slottedEmpty: boolean;
  /** Time budget of one render in milliseconds; renders above it are counted. */
  declare renderBudget: number;
  /** Counts above this are summarised (see `sampling`); 0 shows every count in full. */
  declare maxPoints: number;
  /** How a count above `maxPoints` is summarised: `cap`, `compact` or `round`. */
  declare sampling: string;
  /** While true the badge does no rendering work; changes are applied on `resume()`. */
  declare paused: boolean;
  /** When true, registered features load on first use; when false they load at once. */
  declare lazy: boolean;
  /** Creates the decorative heavy parts (delta, pulse) only once the badge is visible. */
  declare lazyParts: boolean;
  /** `none` (default), `observe` (track the container size) or `adapt` (also drop detail when narrow). */
  declare resizeMode: string;
  /** Container width in pixels below which `resizeMode="adapt"` drops detail. */
  declare minSize: number;
  /** A locale that wins over every other source so output is identical everywhere. */
  declare fixedLocale: string | undefined;
  /** Shown when there is no data at all. */
  declare emptyText: string;
  /** Shown when the data is invalid (NaN, negative, text). */
  declare invalidContent: string;
  /** Replaces the time source and timers of the badge (tests, demos). */
  declare clock: WarBadgeClock | undefined;
  /** Optional custom text for a count; a throwing formatter is contained. */
  declare formatter: ((count: number) => string) | undefined;
  /** Where focus goes when `destroy()` removes a focused badge. */
  declare focusReturn: HTMLElement | undefined;
  declare private errorInfo: WarBadgeErrorState | undefined;
  declare private compact: boolean;
  declare private partsReady: boolean;
  declare private featureStates: Record<string, WarBadgeFeatureState>;

  constructor() {
    super();
    const host = getBadgeHost(this);
    this.variant = 'neutral';
    this.size = 'md';
    this.appearance = 'filled';
    this.shape = 'pill';
    this.pulse = false;
    this.pulseCount = DEFAULT_PULSE_COUNT;
    this.ring = false;
    this.elevation = 0;
    this.icon = '';
    this.text = '';
    this.ribbonStyle = 'ribbon';
    this.overlap = 'rectangular';
    this.standalone = false;
    this.host = 'interactive';
    this.bordered = false;
    this.inline = false;
    this.autoFlip = false;
    this.secondary = false;
    this.clip = false;
    this.label = '';
    this.live = false;
    this.clickable = false;
    this.disabled = false;
    this.dismissible = false;
    this.dismissed = false;
    this.dismissLabel = 'Dismiss';
    this.max = DEFAULT_MAX;
    this.showZero = false;
    this.dot = false;
    this.format = 'cap';
    this.numberingSystem = '';
    this.currency = '';
    this.unit = '';
    this.unitSystem = '';
    this.relativeDate = false;
    this.calendar = '';
    this.timeZone = '';
    this.bidi = 'auto';
    this.isolate = true;
    this.abbreviate = false;
    this.pseudoLocale = 'off';
    this.writingMode = 'horizontal-tb';
    this.lineHeight = 0;
    this.animateChanges = false;
    this.hideWhenEmpty = false;
    this.maxChars = DEFAULT_MAX_CHARS;
    this.fallback = '\u2013';
    this.asyncStatus = 'idle';
    this.hideZero = false;
    this.clearOn = 'none';
    this.tooltipDelay = DEFAULT_TOOLTIP_DELAY;
    this.announced = '';
    this.tooltip = '';
    this.showOnFocus = true;
    this.textAlternative = 'sr';
    this.announce = false;
    this.announceLevel = 'concise';
    this.motion = 'auto';
    this.touchTargets = false;
    this.forcedPreview = false;
    this.changeSummary = '';
    this.announcement = '';
    this.tooltipOpen = false;
    this.slottedText = '';
    this.slottedIcon = false;
    this.slottedTooltip = false;
    this.slottedEmpty = false;
    this.selected = false;
    this.loading = false;
    this.renderBudget = DEFAULT_RENDER_BUDGET_MS;
    this.maxPoints = 0;
    this.sampling = 'cap';
    this.paused = false;
    this.lazy = true;
    this.lazyParts = false;
    this.resizeMode = 'none';
    this.minSize = 0;
    this.emptyText = '';
    this.invalidContent = '';
    this.compact = false;
    this.partsReady = false;
    this.featureStates = {};
    try {
      host.internals = this.attachInternals();
    } catch {
      host.internals = undefined;
    }
  }

  /** Counters of the observers shared by every badge on the page. */
  static observerStats(): ReturnType<typeof sharedObserverStats> {
    return sharedObserverStats();
  }

  /** The reference states used for screenshot and accessibility checks. */
  static get referenceStates(): readonly WarBadgeReferenceState[] {
    return WAR_BADGE_REFERENCE_STATES;
  }
}

defineWarElement('badge', WarBadge);

export { BADGE_KEYMAP, WAR_BADGE_ICONS } from './badge-constants.js';
export { type WarBadgeMotion, type WarBadgeTextAlternative, type WarBadgeAnnounceLevel, type WarBadgeErrorState, type WarBadgeErrorDetail, type WarBadgeLogEntry, type WarBadgePerf, type WarBadgeSnapshot, type WarBadgeDiagnostics, type WarBadgeFormat, type WarBadgeIcon, type WarBadgeTrend, type WarBadgeSubscribable, type WarBadgeValue, type WarBadgeItem, type WarBadgeItemState, type WarBadgeVariant, type WarBadgeSize, type WarBadgeShape, type WarBadgeStatus, type WarBadgeRibbon, type WarBadgeRibbonStyle, type WarBadgePlacement, type WarBadgeOverlap, type WarBadgeHost, type WarBadgeClearOn, type WarBadgeChangeReason, type WarBadgeChangeDetail, type WarBadgeClickDetail, type WarBadgeDismissDetail, type WarBadgeInteractionDetail } from './badge-types.js';
export { parseCount, truncate, formatCount } from './badge-count.js';
export { safeHref, readSeen, parseOffset, flipAxes } from './badge-storage.js';
export { isValidColor, isValidGradient, parseRgb, contrastRatio } from './badge-color.js';
