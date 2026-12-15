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
  formatMessage,
  validateMessage,
  type Message,
  type MessageValues,
} from '@warlockcode/warui-core';
import { detectDirection, resolveDirection } from '@warlockcode/warui-core/i18n/locale';
import { formatNumber } from '@warlockcode/warui-core/i18n/formatters';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { devWarn, isDevMode, WarUITestMode } from '../../base/dev-warn.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { parseChipColor, type WarChipColorAnalysis } from './chip-color.js';
import {
  CHIP_UNIT_SYSTEMS,
  CHIP_WRITING_MODES,
  abbreviateChipLabel,
  formatChipDate,
  formatChipQuantity,
  toPseudoLocale,
} from './chip-i18n.js';
import {
  CHIP_EVENT_LOG_LIMIT,
  CHIP_RESIZE_MODES,
  CHIP_SAMPLING_METHODS,
  ChipRingLog,
  DEFAULT_CHIP_RENDER_BUDGET_MS,
  WAR_CHIP_REFERENCE_STATES,
  isInvalidChipCount,
  observeChipSize,
  observeChipVisibility,
  sharedChipObserverStats,
  summariseChipCount,
  systemChipClock,
  warChipTestHooks,
  type WarChipClock,
  type WarChipDiagnostics,
  type WarChipErrorDetail,
  type WarChipErrorState,
  type WarChipFeature,
  type WarChipFeatureState,
  type WarChipHealth,
  type WarChipLogEntry,
  type WarChipPerf,
  type WarChipReferenceState,
  type WarChipSnapshot,
  type WarChipTestPart,
} from './chip-reliability.js';
import {
  WAR_APPEARANCES,
  WAR_TONES,
  enumOr,
  toneStyles,
  type WarAppearance,
  type WarShape,
  type WarSize,
  type WarTone,
} from '../../base/variants.js';
import { en as chipEnglish } from '@warlockcode/warui-core/i18n/messages/chip';
import { registerMessages } from '../../base/messages.js';

registerMessages('chip', 'en', chipEnglish);

const CHIP_VARIANTS = [
  'default',
  'filter',
  'choice',
  'input',
  'suggestion',
] as const;
const CHIP_SIZES = ['sm', 'md', 'lg'] as const satisfies readonly WarSize[];
const CHIP_SHAPES = ['rounded', 'pill'] as const satisfies readonly WarShape[];
const CHIP_THEMES = ['light', 'dark', 'auto', 'high-contrast'] as const;
const CHIP_DENSITIES = ['compact', 'normal', 'comfortable'] as const;
/** Stable set of styling states, reflected in `data-state` and `:state()`. */
const CHIP_STATES = [
  'selected',
  'disabled',
  'readonly',
  'invalid',
  'empty',
] as const;
const LINK_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'] as const;
const IMAGE_PROTOCOLS = ['http:', 'https:'] as const;
const DEFAULT_REMOVE_KEYS = ['Backspace', 'Delete'] as const;
const REMOVE_ANIMATION_MS = 160;

/** Status vocabulary: the semantic tone and the non-colour glyph of each status. */
const STATUSES = {
  active: { tone: 'success', glyph: '●' },
  success: { tone: 'success', glyph: '✓' },
  pending: { tone: 'warning', glyph: '○' },
  warning: { tone: 'warning', glyph: '!' },
  failed: { tone: 'danger', glyph: '✕' },
  error: { tone: 'danger', glyph: '✕' },
  info: { tone: 'info', glyph: 'i' },
  inactive: { tone: 'neutral', glyph: '–' },
} as const satisfies Record<string, { tone: WarTone; glyph: string }>;
const STATUS_NAMES = Object.keys(STATUSES) as WarChipStatus[];

const ANNOUNCE_LEVELS = ['off', 'brief', 'verbose'] as const;
const TEXT_ALTERNATIVES = ['hidden', 'visible', 'assistive'] as const;
const MOTIONS = ['auto', 'reduce', 'full'] as const;
/** Milliseconds during which announcements are grouped into one message. */
const ANNOUNCE_GROUP_MS = 150;
/** Most changes listed by `describeChanges()` before the rest is summarised. */
const MAX_LISTED_CHANGES = 3;
const VARIANT_NAMES: Record<string, string> = {
  default: 'Chip',
  filter: 'Filter chip',
  choice: 'Choice chip',
  input: 'Input chip',
  suggestion: 'Suggestion chip',
};

let chipId = 0;

/** Converter for boolean options that default to true and are turned off with `="false"`. */
const defaultTrue = {
  fromAttribute: (value: string | null): boolean => value !== 'false',
};

/** One key the chip answers, with the pointer action it replaces. */
export interface WarChipKeyBinding {
  /** `KeyboardEvent.key` values; `' '` is the space bar. */
  readonly keys: readonly string[];
  readonly action: 'activate' | 'remove' | 'dismiss' | 'focus';
  /** Verb phrase used in help text, for example `removes the chip`. */
  readonly description: string;
  /** The pointer-only action this key makes unnecessary. */
  readonly pointerAction: string;
}

/**
 * Every key a `war-chip` responds to. Modified keys (Ctrl, Meta, Alt), held
 * keys and IME composition are never handled, so browser and OS shortcuts keep
 * working.
 */
export const CHIP_KEYMAP: readonly WarChipKeyBinding[] = [
  {
    keys: ['Enter', ' '],
    action: 'activate',
    description: 'activates the chip',
    pointerAction: 'Click the chip',
  },
  {
    keys: ['Backspace', 'Delete'],
    action: 'remove',
    description: 'removes the chip',
    pointerAction: 'Click the remove button',
  },
  {
    keys: ['Tab'],
    action: 'focus',
    description: 'moves focus to the chip and shows its details',
    pointerAction: 'Hover the chip',
  },
  {
    keys: ['Escape'],
    action: 'dismiss',
    description: 'hides the details',
    pointerAction: 'Move the pointer away',
  },
];

function keyName(key: string): string {
  return key === ' ' ? 'Space' : key;
}

export type WarChipAnnounceLevel = (typeof ANNOUNCE_LEVELS)[number];
export type WarChipTextAlternative = (typeof TEXT_ALTERNATIVES)[number];
export type WarChipMotion = (typeof MOTIONS)[number];
const CHIP_BIDI = ['isolate', 'plaintext', 'none'] as const;
/** Messages shared by every chip: built-in catalogs plus `WarChip.setMessages`. */
const chipMessages = new Messages();

export type WarChipBidi = (typeof CHIP_BIDI)[number];
/** Detail of the `war-localechange` event. */
export interface WarChipLocaleChange {
  locale: string;
  direction: 'ltr' | 'rtl';
}
export type WarChipVariant = (typeof CHIP_VARIANTS)[number];
export type WarChipSize = (typeof CHIP_SIZES)[number];
export type WarChipShape = (typeof CHIP_SHAPES)[number];
export type WarChipStatus = keyof typeof STATUSES;
export type WarChipTheme = (typeof CHIP_THEMES)[number];
export type WarChipDensity = (typeof CHIP_DENSITIES)[number];
export type WarChipState = (typeof CHIP_STATES)[number];

function resolveUrl(value: string, doc: Document): URL | undefined {
  for (const base of [doc.baseURI, 'http://localhost/']) {
    try {
      return new URL(value, base);
    } catch {
      /* try the next base */
    }
  }
  return undefined;
}

/**
 * Returns `value` when it is a safe URL (relative, or one of the allowed
 * protocols); `javascript:`, `data:` and malformed values return undefined.
 */
export function safeUrl(
  value: unknown,
  doc: Document = document,
  protocols: readonly string[] = LINK_PROTOCOLS,
): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (!text) return undefined;
  const url = resolveUrl(text, doc);
  return url && protocols.includes(url.protocol) ? text : undefined;
}

/**
 * Compact element for tags, filters, choices and entered values.
 * @tag war-chip
 * @attr {string} label - Visible text; truncated with an ellipsis and shown in full as a tooltip.
 * @attr {WarChipVariant} variant - `default | filter | choice | input | suggestion`; invalid values fall back to `default`.
 * @attr {WarChipSize} size - `sm | md | lg`; invalid values fall back to `md`.
 * @attr {WarTone} tone - Semantic colour role. Invalid values are ignored.
 * @attr {string} color - Custom CSS colour or gradient with automatic WCAG contrast checks. Unsafe or invalid values are rejected.
 * @attr {WarAppearance} appearance - `filled | outlined | soft`. Invalid values are ignored.
 * @attr {string} avatar - Image URL shown before the label (http, https or relative); falls back to the initial when it fails to load.
 * @attr {number} count - Non-negative integer shown after the label; invalid values are ignored.
 * @attr {number} count-max - Largest count shown in full (default 99); larger counts show `99+`.
 * @attr {boolean} clickable - Render as a button with hover, focus and pressed states.
 * @attr {string} href - Render a link. Unsafe URLs such as `javascript:` are ignored.
 * @attr {string} target - Link target context; `_blank` marks the link as external.
 * @attr {string} rel - Link relationship.
 * @attr {string} external-label - Screen-reader text appended to external links; overrides the translated `externalLink` message.
 * @attr {boolean} selectable - Toggle `selected` on activation (implied by `filter` and `choice`).
 * @attr {boolean} selected - Selected state.
 * @attr {boolean} required - A selected choice chip cannot be deselected by the user.
 * @attr {string} name - Group name; selecting a choice chip deselects the others with the same name (or its siblings when empty).
 * @attr {string} value - String key exposed in events and submitted by forms; defaults to the label. A number is converted to text; an object set through the property moves to `data` and the label is used as the key.
 * @prop {unknown} data - Any value (for example an object) carried by the chip and returned in event details as `data`. Not an attribute.
 * @attr {boolean} disable-empty - Disable the chip while its `count` is 0.
 * @attr {boolean} pinnable - Show a pin button; it emits `war-pin` and toggles `pinned`.
 * @attr {boolean} pinned - Pinned state of a pinnable chip.
 * @attr {string} pin-label - Accessible name prefix of the pin button (default `Pin`).
 * @attr {string} unpin-label - Accessible name prefix of the pin button while pinned (default `Unpin`).
 * @attr {boolean} menu - Show an actions button that opens the content of the `menu` slot. Without slotted content no button is shown.
 * @attr {string} menu-label - Accessible name prefix of the actions button (default `Actions`).
 * @attr {WarChipStatus} status - `active | success | pending | warning | failed | error | info | inactive`; shows a glyph and text besides the colour. Unknown values are ignored.
 * @attr {boolean} invalid - Marks an input chip as invalid.
 * @attr {string} pattern - Regular expression the value must match, else the chip is invalid. A malformed pattern is ignored.
 * @attr {string} remove-label - Accessible name prefix of the remove button; overrides the translated `remove` message.
 * @attr {boolean} removable - Show a remove button on any variant. After a non-cancelled `war-remove` the chip animates away and removes itself from the DOM (input chips only emit the event and leave removal to the app).
 * @attr {string} remove-keys - Comma separated `KeyboardEvent.key` values that request removal while the chip is focused (default `Backspace,Delete`). Keys are ignored while an IME composes. Focus moves to the next chip, else the previous one.
 * @attr {number} undo-window - Milliseconds during which a removal can be undone (default 0, no undo). The chip shows `<label> removed` with an Undo button, or Ctrl/Cmd+Z, until it expires.
 * @attr {string} undo-label - Text of the undo button (default `Undo`).
 * @attr {string} removed-label - Text shown after the label while a removal can be undone (default `removed`).
 * @attr {string} error - Validation message; marks the chip invalid and is shown as a tooltip and read by screen readers.
 * @attr {string} locale - BCP 47 locale for texts, numbers and direction; defaults to the `lang` of the chip or the page. Invalid values fall back to the page language. Changing it re-renders without losing state and fires `war-localechange`.
 * @attr {string} dir - Native `ltr | rtl | auto`; the layout mirrors with it. Without it the direction is inherited from the page, or derived from `locale` when that is set. `auto` follows the first strong letter of the label.
 * @attr {string} numbering-system - Numbering system of the displayed count, for example `arab` or `deva`. Unsupported values fall back to the locale default; the `count` value stays a plain number.
 * @attr {string} date - ISO date string or timestamp formatted in the active locale using `dateFormat`, `calendar` and `time-zone`.
 * @prop {Intl.DateTimeFormatOptions} dateFormat - Options passed to `Intl.DateTimeFormat` for `date`.
 * @attr {string} calendar - Calendar system for `date` (for example `gregory`, `hebrew`, `islamic`, `japanese`).
 * @attr {string} time-zone - IANA time zone for `date` (for example `UTC`, `America/Bogota`).
 * @attr {string} currency - ISO 4217 currency code to format `count` as currency (for example `USD`, `EUR`).
 * @attr {string} unit - Measurement unit to format `count` (for example `kilometer`, `kilogram`, `celsius`).
 * @attr {'metric' | 'imperial'} unit-system - Unit system (`metric | imperial`) for automatic unit conversion.
 * @attr {number} abbreviate - Maximum grapheme length for the displayed label; keeps the full label in tooltips and assistive text.
 * @attr {boolean} pseudo-locale - Renders accented, lengthened pseudo-localised text for layout and overflow testing.
 * @attr {'horizontal-tb' | 'vertical-rl' | 'vertical-lr'} writing-mode - Writing mode (`horizontal-tb | vertical-rl | vertical-lr`) for vertical and complex scripts.
 * @attr {WarChipBidi} bidi - `isolate | plaintext | none`. `isolate` (default) detects the direction of the label itself and isolates it from its surroundings; the text is never altered.
 * @prop {Intl.NumberFormatOptions} numberFormat - Options of the count formatting, for example `{ notation: 'compact' }`.
 * @prop {Record<string, Message>} messages - Message overrides for this chip, by key (`remove`, `externalLink`, `items`, `status*`). Plural templates use `{ type: 'plural', argument, variants }`; invalid templates are ignored.
 * @attr {boolean} disabled - Remove from the tab order and block activation.
 * @attr {boolean} readonly - Keep the chip focusable and readable but block activation, selection and removal.
 * @attr {string} reason - Why the chip is disabled or read-only; shown as a tooltip and read by screen readers.
 * @attr {WarChipShape} shape - `rounded | pill`; invalid values fall back to `rounded`.
 * @attr {string} aria-label - Explicit accessible name of the chip control; replaces the content-derived name.
 * @attr {string} aria-labelledby - IDs (in the same tree as the chip) whose text names the chip; wins over `aria-label`.
 * @attr {string} aria-describedby - IDs (in the same tree as the chip) whose text is added to the chip description.
 * @attr {WarChipAnnounceLevel} announce-level - `off | brief | verbose`; how much the chip announces through the shared polite live region (default `off`, because toggle state is already spoken on focus).
 * @attr {WarChipTextAlternative} text-alternative - `hidden | visible | assistive`; renders the full text form of the chip (see `describe()`), visibly or for assistive technology only, and links it by `aria-describedby`.
 * @attr {string} tooltip - Details shown on hover and focus, dismissible with Escape and kept open while hovered.
 * @attr {number} tooltip-delay - Delay in milliseconds before showing the tooltip on hover or focus (default 0, clamped to 0–5000).
 * @attr {boolean} show-on-focus - Show the tooltip on focus (default true; `show-on-focus="false"` turns it off).
 * @attr {boolean} show-on-hover - Show the tooltip on hover (default true; `show-on-hover="false"` turns it off).
 * @attr {WarChipMotion} motion - `auto | reduce | full`; `auto` follows `prefers-reduced-motion`.
 * @attr {boolean} touch-targets - Always give the chip and its remove button a 44 px target and let the label wrap, instead of only on coarse pointers.
 * @attr {WarChipTheme} theme - `light | dark | auto | high-contrast`. Sets `data-war-theme` on the chip so the WarUI theme tokens apply to it; `auto` follows the nearest theme region or the system. Invalid values are ignored.
 * @attr {WarChipDensity} density - `compact | normal | comfortable`. Sets `data-war-density` on the chip; independent of `size`. Without it the density is inherited from the page. Invalid values are ignored.
 * @attr {number} render-budget - Frame budget in milliseconds for one render (default `16`). Renders over this threshold are counted in `perf.overBudget`.
 * @attr {number} max-points - Counts above this threshold are summarised according to `sampling` (default `0`, off).
 * @attr {'cap' | 'compact' | 'round' | 'window'} sampling - How counts above `max-points` are summarised (`cap`, `compact`, `round`, `window`).
 * @attr {boolean} windowing - Use windowed summary format (`1–N / Total`) when summarising counts above `max-points`.
 * @attr {boolean} animated - Enables transitions and animations (default `true`; set `animated="false"` to disable). Respects `prefers-reduced-motion`.
 * @attr {boolean} paused - Suspends rendering while true; pending changes apply together on `resume()`.
 * @attr {boolean} lazy-parts - Defers heavy decorative shadow parts (avatar image, menu and tooltip popups) until the chip becomes visible via a shared `IntersectionObserver`.
 * @attr {boolean} lazy - Loads registered features only on first `loadFeature()` call (default `true`; `lazy="false"` loads immediately).
 * @attr {boolean} loading - Marks the chip in the loading data state with `aria-busy="true"`.
 * @attr {boolean} partial - Marks the chip in the partial-data state.
 * @attr {string} empty-content - Custom content shown when the chip has no label or content.
 * @attr {string} invalid-content - Custom guidance shown when the chip is in an invalid data state.
 * @attr {string} partial-content - Custom guidance shown when the chip has partial data.
 * @attr {'none' | 'observe' | 'adapt'} resize-mode - Container resize observation mode: `none` (default), `observe`, or `adapt` (hides non-essential detail below `min-size`).
 * @attr {number} min-size - Container width in pixels below which `resize-mode="adapt"` switches to compact layout.
 * @attr {string} fixed-locale - Deterministic BCP 47 locale that overrides `locale`, `lang` and page locale.
 * @slot - Rich content shown after the label.
 * @slot label - Replaces the label text; the label text stays when the slot is empty.
 * @slot icon - Leading icon.
 * @slot avatar - Leading avatar, replaces the `avatar` attribute.
 * @slot secondary - Secondary line of text.
 * @slot trailing - Trailing icon or content, shown before the count.
 * @slot menu - Menu items (for example buttons with `role="menuitem"` and a `data-action`) shown in a popup opened by the actions button.
 * @slot tooltip - Rich hover-card or tooltip content; replaces the plain `tooltip` text.
 * @fires {CustomEvent<{variant:string,value:string,data:unknown}>} war-click - Cancelable event before a chip is activated.
 * @fires {CustomEvent<{selected:boolean,value:string,data:unknown}>} war-change - Cancelable event before the selected state changes.
 * @fires {CustomEvent<{value:string,label:string,data:unknown}>} war-remove - Cancelable event when an input chip asks to be removed.
 * @fires {CustomEvent<{value:string,data:unknown}>} war-suggest - A suggestion chip was activated.
 * @fires {CustomEvent<{value:string,label:string,data:unknown,pinned:boolean}>} war-pin - Cancelable event before the pin button toggles `pinned`; `pinned` is the next state.
 * @fires {CustomEvent<{open:boolean}>} war-menu-toggle - The actions menu opened or closed.
 * @fires {CustomEvent<{action:string,value:string,data:unknown}>} war-menu-select - A menu item was chosen; `action` is its `data-action`, `value` attribute or text.
 * @fires {CustomEvent<{component:string,action:string,variant:string}>} war-interaction - Plain, content-free report of a user interaction (`click`, `select`, `deselect`, `remove`, `pin`, `unpin`, `menu-open`, `menu-select`) so the host can measure itself. The library sends nothing anywhere; disabled chips report nothing.
 * @fires {CustomEvent<{value:string,label:string}>} war-removed - A removable chip finished leaving the DOM (fired just before it is detached).
 * @fires {CustomEvent<{value:string,label:string}>} war-undo - A pending removal was undone.
 * @fires {CustomEvent<{locale:string,direction:string}>} war-localechange - The effective locale or direction changed; fired once per change after the chip re-rendered.
 * @fires {CustomEvent<{key:string,action:string,variant:string}>} war-key - A mapped key was handled (see `keymap`).
 * @fires {CustomEvent<{message:string}>} war-announce - A message was sent to the live region.
 * @fires {CustomEvent<{color:string}>} war-chip-color-invalid - An invalid or unsafe custom colour was rejected.
 * @fires {CustomEvent<{color:string,contrastRatio:number,passesAA:boolean}>} war-chip-color-contrast - The custom colour contrast ratio fell below WCAG AA (4.5:1).
 * @fires {CustomEvent<{open:boolean,placement:string}>} war-chip-tooltip-toggle - The tooltip or hover card opened or closed.
 * @fires {CustomEvent<{source:string,message:string,error:unknown,recoverable:boolean}>} war-chip-error - Contained runtime fault from a formatter, feature loader or render cycle.
 * @fires {CustomEvent<{perf:unknown,events:unknown,warnings:unknown,state:unknown,localOnly:boolean,enabled:boolean}>} war-chip-diagnostics - Local diagnostics snapshot emitted when explicitly requested with `diagnostics({ emit: true })`.
 * @csspart base - Chip container.
 * @csspart control - Native button, link or span.
 * @csspart check - Check mark of a filter chip.
 * @csspart status - Status glyph.
 * @csspart avatar - Leading avatar wrapper.
 * @csspart icon - Leading icon wrapper.
 * @csspart content - Label and secondary text.
 * @csspart label - Label text.
 * @csspart secondary - Secondary text.
 * @csspart trailing - Trailing content wrapper.
 * @csspart count - Count.
 * @csspart remove - Remove button.
 * @csspart undo - Undo button shown while a removal can be undone.
 * @csspart undo-text - Text shown while a removal can be undone.
 * @csspart tooltip - Tooltip bubble.
 * @csspart text-alternative - Text form of the chip.
 * @csspart pin - Pin button.
 * @csspart menu-button - Actions button.
 * @csspart menu - Popup holding the `menu` slot.
 * @csspart loading - Loading indicator.
 * @csspart state-message - Guidance text for empty, partial or invalid states.
 * @csspart retry - Recovery button shown when a contained error is active.
 * @csspart feature-placeholder - Polite placeholder shown while a lazy feature loads.
 * @cssprop --war-chip-background - Custom background.
 * @cssprop --war-chip-foreground - Custom foreground.
 * @cssprop --war-chip-border - Custom border color.
 * @cssprop --war-chip-max-inline-size - Maximum width before the label is truncated.
 * @cssprop --war-chip-radius - Corner radius (default `--war-radius-lg`).
 * @cssprop --war-chip-border-width - Border width (default `--war-border-width`).
 * @cssprop --war-chip-padding-inline - Inline padding of the control (default `--war-space-sm`).
 * @cssprop --war-chip-gap - Gap between the pieces of the chip (default `--war-space-xs`).
 * @cssprop --war-chip-min-block-size - Minimum block size (default from the density and size).
 * @cssprop --war-chip-shadow - Elevation shadow (default `--war-elevation-none`).
 * @cssprop --war-chip-font-family - Font family (default `--war-font-family`).
 * @cssprop --war-chip-font-size - Base font size before scaling (default `--war-font-size-sm`, `--war-font-size-md` for `lg`).
 * @cssprop --war-chip-font-weight - Font weight (default `--war-font-weight-normal`).
 * @cssprop --war-chip-font-scale - Unitless multiplier of the font size (default 1).
 * @cssprop --war-chip-line-height - Line height of chip text (default `--war-line-height-normal`), adaptable for tall scripts.
 * @cssprop --war-chip-number-variant - `font-variant-numeric` of the count (default `tabular-nums`).
 * @state selected - The chip is selected; also `data-state` token `selected`.
 * @state disabled - The chip or its group is disabled.
 * @state readonly - The chip or its group is read-only.
 * @state invalid - The chip is invalid.
 * @state empty - The chip has no label and no content.
 */
export class WarChip extends WarElement {
  static development = false;
  /** Turns local-only diagnostics warnings on (`diagnostics()`). Off by default in production. */
  static diagnosticsEnabled = false;
  /** Exposes `data-testid` attributes and records `eventLog` when true; set false to strip test hooks in production. */
  static get testHooks(): boolean {
    return warChipTestHooks.enabled;
  }
  static set testHooks(value: boolean) {
    warChipTestHooks.enabled = value;
  }
  static override properties = {
    label: { reflect: true },
    variant: { reflect: true },
    size: { reflect: true },
    tone: { reflect: true },
    color: { reflect: true },
    appearance: { reflect: true },
    avatar: { reflect: true },
    count: {
      reflect: true,
      converter: {
        fromAttribute: (text: string | null): number | undefined =>
          text === null ? undefined : Number(normalizeDigits(text.trim())),
        toAttribute: (value: unknown): string | null =>
          typeof value === 'number' || typeof value === 'string'
            ? String(value)
            : null,
      },
    },
    locale: { reflect: true },
    numberingSystem: { attribute: 'numbering-system', reflect: true },
    date: { reflect: true },
    dateFormat: { attribute: false },
    calendar: { reflect: true },
    timeZone: { attribute: 'time-zone', reflect: true },
    currency: { reflect: true },
    unit: { reflect: true },
    unitSystem: { attribute: 'unit-system', reflect: true },
    abbreviate: { type: Number, reflect: true },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale', reflect: true },
    writingMode: { attribute: 'writing-mode', reflect: true },
    bidi: { reflect: true },
    numberFormat: { attribute: false },
    messages: { attribute: false },
    countMax: { type: Number, attribute: 'count-max', reflect: true },
    clickable: { type: Boolean, reflect: true },
    href: { reflect: true },
    target: { reflect: true },
    rel: { reflect: true },
    externalLabel: { attribute: 'external-label' },
    selectable: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    name: { reflect: true },
    value: { reflect: true },
    status: { reflect: true },
    invalid: { type: Boolean, reflect: true },
    pattern: { reflect: true },
    removeLabel: { attribute: 'remove-label' },
    removable: { type: Boolean, reflect: true },
    removeKeys: {
      attribute: 'remove-keys',
      converter: {
        fromAttribute: (text: string | null): string[] =>
          text ? text.split(',').map((key) => key.trim()) : [],
      },
    },
    undoWindow: { type: Number, reflect: true, attribute: 'undo-window' },
    undoLabel: { attribute: 'undo-label' },
    removedLabel: { attribute: 'removed-label' },
    error: { reflect: true },
    pendingRemoval: { state: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    reason: { reflect: true },
    shape: { reflect: true },
    data: { attribute: false },
    disableEmpty: { type: Boolean, attribute: 'disable-empty', reflect: true },
    pinnable: { type: Boolean, reflect: true },
    pinned: { type: Boolean, reflect: true },
    pinLabel: { attribute: 'pin-label' },
    unpinLabel: { attribute: 'unpin-label' },
    menu: { type: Boolean, reflect: true },
    menuLabel: { attribute: 'menu-label' },
    theme: { reflect: true },
    density: { reflect: true },
    groupDisabled: { attribute: false },
    groupReadonly: { attribute: false },
    groupSelectable: { attribute: false },
    groupDisableEmpty: { attribute: false },
    rovingTabStop: { attribute: false },
    avatarFailed: { state: true },
    ariaLabelText: { attribute: 'aria-label' },
    ariaLabelledbyIds: { attribute: 'aria-labelledby' },
    ariaDescribedbyIds: { attribute: 'aria-describedby' },
    announceLevel: { attribute: 'announce-level', reflect: true },
    textAlternative: { attribute: 'text-alternative', reflect: true },
    tooltip: { reflect: true },
    tooltipDelay: { type: Number, attribute: 'tooltip-delay', reflect: true },
    showOnFocus: { attribute: 'show-on-focus', converter: defaultTrue },
    showOnHover: { attribute: 'show-on-hover', converter: defaultTrue },
    motion: { reflect: true },
    touchTargets: { type: Boolean, attribute: 'touch-targets', reflect: true },
    tooltipOpen: { state: true },
    hasSlottedTooltipContent: { state: true },
    changeSummary: { state: true },
    menuOpen: { state: true },
    hasMenuContent: { state: true },
    renderBudget: { type: Number, attribute: 'render-budget' },
    maxPoints: { type: Number, attribute: 'max-points', reflect: true },
    sampling: { reflect: true },
    windowing: { type: Boolean, reflect: true },
    animated: { attribute: 'animated', converter: defaultTrue },
    paused: { type: Boolean, reflect: true },
    lazyParts: { type: Boolean, attribute: 'lazy-parts', reflect: true },
    lazy: { attribute: 'lazy', converter: defaultTrue },
    loading: { type: Boolean, reflect: true },
    partial: { type: Boolean, reflect: true },
    emptyContent: { attribute: 'empty-content' },
    invalidContent: { attribute: 'invalid-content' },
    partialContent: { attribute: 'partial-content' },
    resizeMode: { attribute: 'resize-mode', reflect: true },
    minSize: { type: Number, attribute: 'min-size', reflect: true },
    fixedLocale: { attribute: 'fixed-locale', reflect: true },
    clock: { attribute: false },
    formatter: { attribute: false },
    labelFormatter: { attribute: false },
    focusReturn: { attribute: false },
    errorInfo: { state: true },
    compact: { state: true },
    partsReady: { state: true },
    featureStates: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
        max-inline-size: min(100%, var(--war-chip-max-inline-size, 20rem));
        vertical-align: middle;
        --war-chip-fill: var(--war-color-surface);
        --war-chip-text: var(--war-color-on-surface);
        --war-chip-stroke: var(--war-color-border-subtle);
      }
      :host([hidden]) {
        display: none;
      }
      [part='base'] {
        display: flex;
        align-items: center;
        min-block-size: var(
          --war-chip-min-block-size,
          var(--war-control-block-size)
        );
        border: var(--war-chip-border-width, var(--war-border-width)) solid
          var(--war-chip-border, var(--war-chip-stroke));
        border-radius: var(--war-chip-radius, var(--war-radius-lg));
        background: var(--war-chip-background, var(--war-chip-fill));
        color: var(--war-chip-foreground, var(--war-chip-text));
        box-shadow: var(--war-chip-shadow, var(--war-elevation-none));
        font-family: var(--war-chip-font-family, var(--war-font-family));
        font-weight: var(--war-chip-font-weight, var(--war-font-weight-normal));
        font-size: calc(
          var(--war-chip-font-size, var(--war-font-size-sm)) *
            var(--war-chip-font-scale, 1)
        );
        line-height: var(--war-chip-line-height, var(--war-line-height-normal));
      }
      :host([writing-mode='vertical-rl']) [part='base'] {
        writing-mode: vertical-rl;
        text-orientation: mixed;
      }
      :host([writing-mode='vertical-lr']) [part='base'] {
        writing-mode: vertical-lr;
        text-orientation: mixed;
      }
      [part='control'] {
        display: flex;
        flex: 1 1 auto;
        align-items: center;
        gap: var(--war-chip-gap, var(--war-space-xs));
        min-inline-size: 0;
        min-block-size: inherit;
        padding-inline: var(--war-chip-padding-inline, var(--war-space-sm));
        padding-block: 0;
        border: 0;
        border-radius: inherit;
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: start;
        text-decoration: none;
      }
      button[part='control'],
      a[part='control'] {
        cursor: pointer;
      }
      button[part='control']:hover,
      a[part='control']:hover {
        background: color-mix(in srgb, currentColor 12%, transparent);
      }
      button[part='control']:active,
      a[part='control']:active {
        background: color-mix(in srgb, currentColor 22%, transparent);
      }
      [part='control'][aria-disabled='true'] {
        cursor: default;
      }
      :host([size='sm']) [part='base'] {
        /* Never below 1.5rem (24 CSS px), even in compact density. */
        min-block-size: var(
          --war-chip-min-block-size,
          max(1.5rem, calc(var(--war-control-block-size) - var(--war-space-sm)))
        );
      }
      :host([size='lg']) [part='base'] {
        min-block-size: var(
          --war-chip-min-block-size,
          calc(var(--war-control-block-size) + var(--war-space-xs))
        );
        font-size: calc(
          var(--war-chip-font-size, var(--war-font-size-md)) *
            var(--war-chip-font-scale, 1)
        );
      }
      [part='content'] {
        display: flex;
        flex-direction: column;
        min-inline-size: 0;
        padding-block: var(--war-space-xs);
      }
      [part='label'],
      [part='secondary'] {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      [part='label'][data-bidi='plaintext'] {
        unicode-bidi: plaintext;
      }
      [part='secondary'] {
        font-size: var(--war-font-size-xs, var(--war-font-size-sm));
        opacity: 0.8;
      }
      /* Directional icons opt in with data-war-mirror and flip in RTL. */
      [part='base'][dir='rtl'] ::slotted([data-war-mirror]) {
        transform: scaleX(-1);
      }
      [part='avatar'],
      [part='icon'],
      [part='trailing'],
      [part='status'],
      [part='check'] {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
      }
      [part='avatar'] {
        inline-size: var(--war-space-lg);
        block-size: var(--war-space-lg);
        margin-inline-start: calc(var(--war-space-xs) * -1);
        overflow: hidden;
        border-radius: var(--war-radius-lg);
        background: var(--war-color-surface-variant, var(--war-color-surface));
        font-size: var(--war-font-size-xs, var(--war-font-size-sm));
      }
      [part='avatar'] img {
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
      }
      [part='check'] {
        inline-size: 1em;
      }
      [part='check'][data-hidden] {
        visibility: hidden;
      }
      [part='count'] {
        unicode-bidi: isolate;
        font-variant-numeric: var(--war-chip-number-variant, tabular-nums);
        font-weight: var(--war-font-weight-semibold);
      }
      [part='remove'] {
        flex: none;
        align-self: stretch;
        padding-inline: var(--war-space-xs);
        border: 0;
        border-start-end-radius: inherit;
        border-end-end-radius: inherit;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      [part='pin'],
      [part='menu-button'] {
        flex: none;
        align-self: stretch;
        padding-inline: var(--war-space-xs);
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      [part='pin'][aria-pressed='true'] {
        font-weight: var(--war-font-weight-semibold);
      }
      [part='remove']:hover,
      [part='pin']:hover,
      [part='menu-button']:hover {
        background: color-mix(in srgb, currentColor 12%, transparent);
      }
      [part='remove']:disabled,
      [part='pin']:disabled,
      [part='menu-button']:disabled {
        cursor: default;
      }
      [part='undo-text'] {
        padding-inline: var(--war-space-sm);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      [part='undo'] {
        flex: none;
        align-self: stretch;
        padding-inline: var(--war-space-sm);
        border: 0;
        border-start-end-radius: inherit;
        border-end-end-radius: inherit;
        background: transparent;
        color: inherit;
        font: inherit;
        font-weight: var(--war-font-weight-semibold);
        text-decoration: underline;
        cursor: pointer;
      }
      [part='undo']:hover {
        background: color-mix(in srgb, currentColor 12%, transparent);
      }
      :host([data-removing]) [part='base'] {
        opacity: 0;
        transform: scale(0.9);
        pointer-events: none;
        transition:
          opacity 160ms ease,
          transform 160ms ease;
      }
      @media (prefers-reduced-motion: reduce) {
        :host([data-removing]) [part='base'] {
          transition: none;
        }
      }
      [part='base'] {
        position: relative;
      }
      [part='menu'] {
        position: absolute;
        inset-block-start: 100%;
        inset-inline-start: 0;
        z-index: 1;
        display: flex;
        flex-direction: column;
        min-inline-size: max-content;
        padding: var(--war-space-xs);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-lg);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
      }
      [part='menu'][hidden] {
        display: none;
      }
      [part='menu'][data-placement='top'] {
        inset-block-start: auto;
        inset-block-end: 100%;
      }
      [part='menu'][data-align='end'] {
        inset-inline-start: auto;
        inset-inline-end: 0;
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      :host([selected]) {
        --war-chip-fill: var(--war-color-primary-container);
        --war-chip-text: var(--war-color-on-primary-container);
        --war-chip-stroke: var(--war-color-primary);
      }
      :host([variant='suggestion']) {
        --war-chip-stroke: var(--war-color-border);
      }
      :host([status='active']),
      :host([status='success']) {
        --war-chip-fill: var(--war-color-success-container);
        --war-chip-text: var(--war-color-on-success-container);
        --war-chip-stroke: var(--war-color-success-container);
      }
      :host([status='pending']),
      :host([status='warning']) {
        --war-chip-fill: var(--war-color-warning-container);
        --war-chip-text: var(--war-color-on-warning-container);
        --war-chip-stroke: var(--war-color-warning-container);
      }
      :host([status='failed']),
      :host([status='error']) {
        --war-chip-fill: var(--war-color-danger-container);
        --war-chip-text: var(--war-color-on-danger-container);
        --war-chip-stroke: var(--war-color-danger-container);
      }
      :host([status='info']) {
        --war-chip-fill: var(--war-color-info-container);
        --war-chip-text: var(--war-color-on-info-container);
        --war-chip-stroke: var(--war-color-info-container);
      }
      :host([status='inactive']) {
        --war-chip-fill: var(--war-color-neutral-container);
        --war-chip-text: var(--war-color-on-neutral-container);
        --war-chip-stroke: var(--war-color-neutral-container);
      }
      ${toneStyles('chip')}
      :host([data-invalid]) {
        --war-chip-stroke: var(--war-color-danger);
      }
      :host([shape='pill']) [part='base'] {
        border-radius: calc(var(--war-radius-lg) * 100);
      }
      @media (pointer: coarse) {
        [part='base'] {
          min-block-size: var(--war-touch-target-size, 2.75rem);
        }
        [part='remove'],
        [part='pin'],
        [part='menu-button'],
        [part='undo'] {
          min-inline-size: var(--war-touch-target-size, 2.75rem);
        }
      }
      :host([touch-targets]) [part='base'] {
        min-block-size: var(--war-touch-target-size, 2.75rem);
      }
      :host([touch-targets]) [part='remove'],
      :host([touch-targets]) [part='pin'],
      :host([touch-targets]) [part='menu-button'],
      :host([touch-targets]) [part='undo'] {
        min-inline-size: var(--war-touch-target-size, 2.75rem);
      }
      :host([touch-targets]) [part='label'],
      :host([touch-targets]) [part='secondary'] {
        overflow-wrap: anywhere;
        white-space: normal;
      }
      [part='control']:focus-visible,
      [part='remove']:focus-visible,
      [part='pin']:focus-visible,
      [part='menu-button']:focus-visible,
      [part='undo']:focus-visible {
        outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
          var(--war-focus-ring-color, var(--war-color-focus-ring));
        outline-offset: calc(var(--war-focus-width) * -1);
      }
      :host {
        position: relative;
      }
      [part='control'],
      [part='remove'] {
        transition: background-color 0.15s ease;
      }
      [part='tooltip'] {
        position: absolute;
        z-index: 1;
        inset-block-start: 100%;
        inset-inline-start: 0;
        min-inline-size: max-content;
        max-inline-size: min(20rem, 90vw);
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-lg);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-sm);
        overflow-wrap: anywhere;
        white-space: normal;
        transition: opacity 0.15s ease;
      }
      [part='tooltip'][hidden] {
        display: none;
      }
      [part='tooltip'][data-placement='top'] {
        inset-block-start: auto;
        inset-block-end: 100%;
      }
      [part='tooltip'][data-align='end'] {
        inset-inline-start: auto;
        inset-inline-end: 0;
      }
      [part='base'][data-custom-color] {
        background: var(
          --war-chip-background,
          var(--war-chip-custom-fill, var(--war-chip-fill))
        );
        color: var(
          --war-chip-foreground,
          var(--war-chip-custom-text, var(--war-chip-text))
        );
        border-color: var(
          --war-chip-border,
          var(--war-chip-custom-border, var(--war-chip-stroke))
        );
      }
      [part='base'][data-custom-tone='light'] {
        --war-chip-custom-text: var(
          --war-chip-contrast-light,
          var(--war-color-on-primary)
        );
      }
      [part='base'][data-custom-tone='dark'] {
        --war-chip-custom-text: var(
          --war-chip-contrast-dark,
          var(--war-color-on-surface)
        );
      }
      @media print {
        [part='base'][data-custom-color] {
          background: var(--war-color-surface);
          color: var(--war-color-on-surface);
          border-color: var(--war-color-border);
        }
      }
      [part='text-alternative'] {
        display: block;
        font-size: var(--war-font-size-sm);
        overflow-wrap: anywhere;
      }
      /* Motion override: reduce wins over the system preference, full ignores it. */
      :host([motion='reduce']) *,
      :host([motion='reduce']) *::before,
      :host([motion='reduce']) *::after,
      :host([motion='reduce'][data-removing]) [part='base'],
      :host([data-no-animate]) *,
      :host([data-no-animate]) *::before,
      :host([data-no-animate]) *::after {
        animation: none;
        transition: none;
      }
      [part='loading'],
      [part='feature-placeholder'] {
        display: inline-flex;
        flex: none;
        align-items: center;
        font-size: var(--war-font-size-xs, var(--war-font-size-sm));
        opacity: 0.85;
      }
      [part='state-message'] {
        font-size: var(--war-font-size-xs, var(--war-font-size-sm));
        opacity: 0.85;
      }
      [part='retry'] {
        flex: none;
        align-self: stretch;
        padding-inline: var(--war-space-xs);
        border: 0;
        border-start-end-radius: inherit;
        border-end-end-radius: inherit;
        background: transparent;
        color: var(--war-color-danger);
        font: inherit;
        font-weight: var(--war-font-weight-semibold);
        text-decoration: underline;
        cursor: pointer;
      }
      :host([data-health='error']) [part='base'] {
        border-color: var(--war-color-danger);
      }
      :host([data-health='loading']) [part='base'] {
        opacity: 0.85;
      }
      :host([data-compact]) [part='secondary'],
      :host([data-compact]) [part='trailing'] {
        display: none;
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) *,
        :host(:not([motion='full'])) *::before,
        :host(:not([motion='full'])) *::after,
        :host(:not([motion='full'])[data-removing]) [part='base'] {
          animation: none;
          transition: none;
        }
      }
      :host([disabled]) [part='base'],
      [part='base'][data-disabled] {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='base'][data-readonly] [part='control'] {
        cursor: default;
      }
      [part='base'][data-readonly] [part='control']:hover,
      [part='base'][data-readonly] [part='control']:active {
        background: transparent;
      }
      :host([data-war-theme='high-contrast']) {
        --war-focus-ring-width: calc(var(--war-focus-width) * 2);
      }
      :host([data-war-theme='high-contrast']) [part='base'] {
        border-width: calc(var(--war-border-width) * 2);
      }
      :host([data-war-theme='high-contrast'][selected]) [part='label'] {
        text-decoration: underline;
      }
      :host([data-war-theme='high-contrast'][disabled]) [part='base'] {
        border-style: dashed;
      }
      @media (forced-colors: active) {
        [part='base'] {
          border-color: ButtonText;
          background: ButtonFace;
          color: ButtonText;
          forced-color-adjust: auto;
        }
        [part='base'][data-custom-color] {
          background: ButtonFace;
          color: ButtonText;
          border-color: ButtonText;
        }
        :host([selected]) [part='base'] {
          border-width: calc(var(--war-border-width) * 3);
          background: Highlight;
          color: HighlightText;
          border-color: HighlightText;
        }
        :host([selected]:not([variant='filter'])) [part='control']::before {
          content: '✓';
          content: '✓' / '';
        }
        :host([data-invalid]) [part='base'] {
          border-style: dashed;
        }
        :host([disabled]) [part='base'],
        [part='base'][data-disabled] {
          background: ButtonFace;
          border-color: GrayText;
          color: GrayText;
        }
        [part='control']:focus-visible,
        [part='remove']:focus-visible,
        [part='pin']:focus-visible,
        [part='menu-button']:focus-visible,
        [part='undo']:focus-visible {
          outline-color: CanvasText;
          outline-style: solid;
        }
        [part='tooltip'] {
          background: Canvas;
          border-color: CanvasText;
          color: CanvasText;
        }
      }
    `,
  ];

  declare label: string;
  declare variant: WarChipVariant;
  declare size: WarChipSize;
  declare tone: WarTone | undefined;
  declare color: string | undefined;
  declare appearance: WarAppearance | undefined;
  declare avatar: string | undefined;
  declare count: number | undefined;
  declare countMax: number;
  declare clickable: boolean;
  declare href: string | undefined;
  declare target: string | undefined;
  declare rel: string | undefined;
  declare externalLabel: string | undefined;
  declare locale: string | undefined;
  declare numberingSystem: string | undefined;
  declare date: string | undefined;
  declare dateFormat: Intl.DateTimeFormatOptions | undefined;
  declare calendar: string | undefined;
  declare timeZone: string | undefined;
  declare currency: string | undefined;
  declare unit: string | undefined;
  declare unitSystem: 'metric' | 'imperial' | undefined;
  declare abbreviate: number | undefined;
  declare pseudoLocale: boolean;
  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';
  declare bidi: WarChipBidi;
  declare numberFormat: Intl.NumberFormatOptions | undefined;
  declare messages: Readonly<Record<string, Message>> | undefined;
  declare selectable: boolean;
  declare selected: boolean;
  declare required: boolean;
  declare name: string;
  declare value: string;
  declare status: WarChipStatus | undefined;
  declare invalid: boolean;
  declare pattern: string | undefined;
  declare removeLabel: string | undefined;
  declare removable: boolean;
  declare removeKeys: string[];
  declare undoWindow: number;
  declare undoLabel: string;
  declare removedLabel: string;
  declare error: string | undefined;
  declare private pendingRemoval: boolean;
  declare disabled: boolean;
  declare readonly: boolean;
  declare reason: string | undefined;
  declare shape: WarChipShape;
  declare data: unknown;
  declare disableEmpty: boolean;
  declare pinnable: boolean;
  declare pinned: boolean;
  declare pinLabel: string;
  declare unpinLabel: string;
  declare menu: boolean;
  declare menuLabel: string;
  /** Set by `war-chip-group`: disable chips whose count is 0. */
  declare groupDisableEmpty: boolean;
  /** Set by `war-chip-group` when roving: false removes the chip from the tab order. */
  declare rovingTabStop: boolean;
  declare private menuOpen: boolean;
  declare private hasMenuContent: boolean;
  declare theme: WarChipTheme | undefined;
  declare density: WarChipDensity | undefined;
  /** Scope attributes this chip wrote itself, so it never removes the page's own. */
  private readonly managedScope = new Set<string>();
  private internals: ElementInternals | undefined;
  /** Set by `war-chip-group`: the group is disabled. */
  declare groupDisabled: boolean;
  /** Set by `war-chip-group`: the group is read-only. */
  declare groupReadonly: boolean;
  /** Set by `war-chip-group`: the group manages selection of this chip. */
  declare groupSelectable: boolean;
  declare private avatarFailed: boolean;
  declare ariaLabelText: string | null | undefined;
  declare ariaLabelledbyIds: string | null | undefined;
  declare ariaDescribedbyIds: string | null | undefined;
  declare announceLevel: WarChipAnnounceLevel;
  declare textAlternative: WarChipTextAlternative;
  declare tooltip: string | undefined;
  declare tooltipDelay: number;
  declare showOnFocus: boolean;
  declare showOnHover: boolean;
  declare motion: WarChipMotion;
  declare touchTargets: boolean;
  declare private tooltipOpen: boolean;
  declare private hasSlottedTooltipContent: boolean;
  /** Summary produced by the last `describeChanges()` call. */
  declare changeSummary: string;
  declare renderBudget: number;
  declare maxPoints: number;
  declare sampling: 'cap' | 'compact' | 'round' | 'window';
  declare windowing: boolean;
  declare animated: boolean;
  declare paused: boolean;
  declare lazyParts: boolean;
  declare lazy: boolean;
  declare loading: boolean;
  declare partial: boolean;
  declare emptyContent: string | undefined;
  declare invalidContent: string | undefined;
  declare partialContent: string | undefined;
  declare resizeMode: 'none' | 'observe' | 'adapt';
  declare minSize: number;
  declare fixedLocale: string | undefined;
  declare clock:
    | {
        now(): number;
        setTimeout(callback: () => void, delay: number): unknown;
        clearTimeout(handle: unknown): void;
      }
    | undefined;
  declare formatter: ((count: number) => string) | undefined;
  declare labelFormatter: ((label: string) => string) | undefined;
  declare focusReturn: HTMLElement | undefined;
  declare private errorInfo: WarChipErrorState | undefined;
  declare private compact: boolean;
  declare private partsReady: boolean;
  declare private featureStates: Record<string, WarChipFeatureState>;

  private readonly uid = ++chipId;
  private live: LiveRegionController | undefined;
  private announceQueue: string[] = [];
  private announceTimer: unknown;
  private tooltipDismissed = false;
  private hovered = false;
  private touchTooltipOpen = false;
  private tooltipTimer: unknown;
  private tooltipPlacement: 'bottom' | 'top' = 'bottom';
  private resolvedColor: WarChipColorAnalysis | undefined;
  private baseline: Record<string, unknown> | undefined;
  private static readonly instances = new Set<WarChip>();
  private readonly i18n = new LocalizeController(this, chipMessages);
  /** Valid entries of `messages`. */
  private catalog: Readonly<Record<string, Message>> = {};
  private loadedFor: string | undefined;
  private announced: string | undefined;
  private invalidCount = false;
  private pendingFault: { source: string; error: unknown } | undefined;
  private faultCount = 0;
  private lastGoodLabel: string | undefined;
  private lastGoodCountText: string | undefined;
  private lastSize: { width: number; height: number } | undefined;
  private partsObserved = false;
  private stopVisible: (() => void) | undefined;
  private stopSize: (() => void) | undefined;
  private readonly heldChanges = new Map<PropertyKey, unknown>();
  private readonly log = new ChipRingLog<WarChipLogEntry>(CHIP_EVENT_LOG_LIMIT);
  private readonly warnings = new ChipRingLog<string>(CHIP_EVENT_LOG_LIMIT);
  private readonly features = new Map<
    string,
    {
      loader: () => Promise<unknown>;
      state: WarChipFeatureState;
      loads: number;
      promise?: Promise<void>;
      result?: unknown;
    }
  >();
  private readonly stats = {
    renders: 0,
    totalMs: 0,
    lastMs: 0,
    maxMs: 0,
    overBudget: 0,
    layoutReads: 0,
  };

  /**
   * Replaces or adds the built-in texts of every chip for a language, for
   * example to translate the `remove` message. Invalid templates are skipped
   * and returned by key; missing keys keep falling back to English.
   */
  static setMessages(
    locale: string,
    catalog: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    const rejected = chipMessages.register(locale, catalog);
    for (const chip of WarChip.instances) chip.requestUpdate();
    return rejected;
  }

  /** Adds message overrides to this chip only. */
  setMessages(catalog: Readonly<Record<string, Message>>): void {
    this.messages = { ...this.messages, ...catalog };
  }

  /** The locale in use: `locale` when valid, else the `lang` of the chip or the page. */
  get effectiveLocale(): string {
    return this.ownLocale ?? this.i18n.locale;
  }

  /**
   * The writing direction in use: the `dir` attribute (`auto` follows the
   * label), else the direction of `locale` when set, else the inherited one.
   */
  get resolvedDirection(): 'ltr' | 'rtl' {
    const explicit = this.getAttribute('dir')?.trim().toLowerCase();
    if (explicit === 'ltr' || explicit === 'rtl') return explicit;
    if (explicit === 'auto') {
      const detected = detectDirection(this.label || this.textContent || '');
      if (detected) return detected;
    }
    const own = this.ownLocale;
    return own ? resolveDirection(own) : this.direction;
  }

  private validBcp47(value: unknown): string | undefined {
    if (typeof value !== 'string' || !value.trim()) return undefined;
    try {
      return Intl.getCanonicalLocales(value.trim())[0];
    } catch {
      return undefined;
    }
  }

  /** Formatted date string derived from `date`, `dateFormat`, `calendar`, and `timeZone`. */
  get formattedDate(): string | undefined {
    return formatChipDate(this.date, {
      locale: this.effectiveLocale,
      dateFormat: this.dateFormat,
      calendar: this.calendar,
      timeZone: this.timeZone,
    });
  }

  private get ownLocale(): string | undefined {
    return this.validBcp47(this.fixedLocale) ?? this.validBcp47(this.locale);
  }

  private get activeClock(): WarChipClock {
    return this.clock ?? systemChipClock;
  }

  private get diagnosticsOn(): boolean {
    return WarChip.diagnosticsEnabled || WarChip.development || isDevMode();
  }

  private warn(message: string): void {
    if (this.diagnosticsOn) this.warnings.push(message);
  }

  private testId(part: WarChipTestPart): string | undefined {
    return warChipTestHooks.testId(part);
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    if (WarChip.testHooks) {
      this.log.push({
        type: `war-${name}`,
        detail,
        at: this.activeClock.now(),
      });
    }
    return super.emit(name, detail, options);
  }

  private t(key: string, values?: MessageValues): string {
    const own = Object.hasOwn(this.catalog, key)
      ? this.catalog[key]
      : undefined;
    const raw =
      own === undefined
        ? chipMessages.format(key, this.effectiveLocale, values)
        : formatMessage(own, this.effectiveLocale, values);
    return this.pseudoLocale ? toPseudoLocale(raw) : raw;
  }

  private formatCountText(value: number): string {
    if (this.currency || this.unit) {
      return formatChipQuantity(value, {
        locale: this.effectiveLocale,
        currency: this.currency,
        unit: this.unit,
        unitSystem: this.unitSystem,
        numberingSystem: this.numberingSystem,
      });
    }
    let locale = this.effectiveLocale;
    if (this.numberingSystem) {
      try {
        locale = new Intl.Locale(locale, {
          numberingSystem: this.numberingSystem,
        }).toString();
      } catch {
        /* an invalid numbering system keeps the locale default */
      }
    }
    try {
      return formatNumber(value, locale, this.numberFormat ?? {});
    } catch {
      return formatNumber(value, locale);
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    WarChip.instances.add(this);
    this.disposables.add(() => WarChip.instances.delete(this));
    this.disposables.add(() => this.unbindObservers());
    this.disposables.add(() => {
      if (this.announceTimer !== undefined) this.flushAnnouncements();
    });
    this.addEventListener('click', this.handleMenuClick);
    this.addEventListener('keydown', this.handleMenuKeydown);
    this.hasSlottedTooltipContent = this.hasSlottedTooltip();
    this.disposables.add(() => {
      this.removeEventListener('click', this.handleMenuClick);
      this.removeEventListener('keydown', this.handleMenuKeydown);
    });
    this.bindObservers();
  }

  constructor() {
    super();
    this.announceLevel = 'off';
    this.textAlternative = 'hidden';
    this.tooltipDelay = 0;
    this.showOnFocus = true;
    this.showOnHover = true;
    this.motion = 'auto';
    this.touchTargets = false;
    this.tooltipOpen = false;
    this.hasSlottedTooltipContent = false;
    this.changeSummary = '';
    this.label = '';
    this.variant = 'default';
    this.size = 'md';
    this.countMax = 99;
    this.clickable = false;
    this.bidi = 'isolate';
    this.pseudoLocale = false;
    this.writingMode = 'horizontal-tb';
    this.selectable = false;
    this.selected = false;
    this.required = false;
    this.name = '';
    this.value = '';
    this.invalid = false;
    this.removable = false;
    this.removeKeys = [...DEFAULT_REMOVE_KEYS];
    this.undoWindow = 0;
    this.undoLabel = 'Undo';
    this.removedLabel = 'removed';
    this.pendingRemoval = false;
    this.disabled = false;
    this.readonly = false;
    this.shape = 'rounded';
    this.groupDisabled = false;
    this.groupReadonly = false;
    this.groupSelectable = false;
    this.avatarFailed = false;
    this.disableEmpty = false;
    this.pinnable = false;
    this.pinned = false;
    this.pinLabel = 'Pin';
    this.unpinLabel = 'Unpin';
    this.menu = false;
    this.menuLabel = 'Actions';
    this.groupDisableEmpty = false;
    this.rovingTabStop = true;
    this.menuOpen = false;
    this.hasMenuContent = false;
    this.renderBudget = DEFAULT_CHIP_RENDER_BUDGET_MS;
    this.maxPoints = 0;
    this.sampling = 'cap';
    this.windowing = false;
    this.animated = true;
    this.paused = false;
    this.lazyParts = false;
    this.lazy = true;
    this.loading = false;
    this.partial = false;
    this.resizeMode = 'none';
    this.minSize = 0;
    this.compact = false;
    this.partsReady = true;
    this.featureStates = {};
    try {
      this.internals = this.attachInternals();
    } catch {
      /* custom states are optional; `data-state` always works */
    }
  }

  /** True when the chip has a focusable control (disabled chips and plain labels have none). */
  get focusable(): boolean {
    return this.focusTarget !== null;
  }

  private get focusTarget(): HTMLElement | null {
    const candidates =
      this.shadowRoot?.querySelectorAll<HTMLElement>(
        '[part="control"], [part="remove"]',
      ) ?? [];
    for (const element of candidates) {
      const usable =
        (element.localName === 'button' &&
          !(element as HTMLButtonElement).disabled) ||
        (element.localName === 'a' &&
          element.hasAttribute('href') &&
          element.getAttribute('aria-disabled') !== 'true');
      if (usable) return element;
    }
    return null;
  }

  /** The styling states that currently apply, in a stable order. */
  get states(): WarChipState[] {
    const active: Record<WarChipState, boolean> = {
      selected: this.selected,
      disabled: this.isDisabled,
      readonly: this.isReadonly,
      invalid: this.isInvalid,
      empty: !this.label.trim() && !this.textContent?.trim(),
    };
    return CHIP_STATES.filter((state) => active[state]);
  }

  private syncScope(attribute: string, value: string | undefined): void {
    if (value !== undefined) {
      this.setAttribute(attribute, value);
      this.managedScope.add(attribute);
    } else if (this.managedScope.delete(attribute)) {
      this.removeAttribute(attribute);
    }
  }

  private syncStates(): void {
    const states = this.states;
    if (states.length) this.setAttribute('data-state', states.join(' '));
    else this.removeAttribute('data-state');
    const custom = (this.internals as unknown as { states?: Set<string> })
      ?.states;
    if (!custom) return;
    for (const state of CHIP_STATES) {
      try {
        if (states.includes(state)) custom.add(state);
        else custom.delete(state);
      } catch {
        /* older engines require a `--` prefix; ignore */
      }
    }
  }

  /** True when the chip toggles `selected` on activation. */
  get isSelectable(): boolean {
    return (
      this.selectable ||
      this.groupSelectable ||
      this.variant === 'filter' ||
      this.variant === 'choice'
    );
  }

  /** True when the chip or its group is disabled. */
  get isDisabled(): boolean {
    return (
      this.disabled ||
      this.groupDisabled ||
      ((this.disableEmpty || this.groupDisableEmpty) && this.count === 0)
    );
  }

  /** True when the chip or its group is read-only. */
  get isReadonly(): boolean {
    return this.readonly || this.groupReadonly;
  }

  /** The value exposed in events: `value`, or the label when empty. */
  get resolvedValue(): string {
    return this.value || this.label;
  }

  /** True when `invalid` is set or the value does not match `pattern`. */
  get isInvalid(): boolean {
    if (this.invalid || this.error) return true;
    if (!this.pattern) return false;
    try {
      return !new RegExp(this.pattern, 'u').test(this.resolvedValue);
    } catch {
      return false;
    }
  }

  private get safeHref(): string | undefined {
    return safeUrl(this.href, this.ownerDocument);
  }

  private get isExternal(): boolean {
    if (this.target === '_blank') return true;
    const href = this.safeHref;
    if (!href) return false;
    const url = resolveUrl(href, this.ownerDocument);
    if (!url || !['http:', 'https:'].includes(url.protocol)) return false;
    const origin = this.ownerDocument.defaultView?.location.origin;
    return url.origin !== origin;
  }

  /** The focusable native control; null for static or disabled chips. */
  get focusableControl(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>(
      'button[part="control"]:not(:disabled), a[part="control"][href]',
    );
  }

  override click(): void {
    this.renderRoot.querySelector<HTMLElement>('[part=control]')?.click();
  }

  /** Focuses the chip's first operable element: the control, else the remove button. Disabled chips ignore it. */
  override focus(options?: FocusOptions): void {
    this.firstFocusable()?.focus(options);
  }

  private firstFocusable(): HTMLElement | null {
    return (
      this.renderRoot?.querySelector<HTMLElement>(
        'button[part=control]:not(:disabled), a[part=control][href], span[part=control][tabindex="0"], [part=remove]:not(:disabled), [part=undo]',
      ) ?? null
    );
  }

  /** The accessible name: `aria-labelledby`, `aria-label`, `label`, status, then text content. */
  get accessibleName(): string {
    return (
      this.textOfIds(this.ariaLabelledbyIds) ||
      this.ariaLabelText?.trim() ||
      this.label.trim() ||
      this.status ||
      (this.textContent ?? '').trim()
    );
  }

  /** Short description linked by `aria-describedby`: purpose, actions and referenced text. */
  get accessibleDescription(): string {
    const parts: string[] = [];
    if (this.variant !== 'default')
      parts.push(`${VARIANT_NAMES[this.variant]}.`);
    for (const binding of this.keymap) {
      if (binding.action === 'remove')
        parts.push(`${this.keyLabel(binding)} ${binding.description}.`);
    }
    const referenced = this.textOfIds(this.ariaDescribedbyIds);
    if (referenced) parts.push(referenced);
    return parts.join(' ');
  }

  /**
   * Full text form of the chip: kind, name, state and keys. It always matches
   * the visual state because it is built from the same properties.
   */
  describe(): string {
    const name = this.accessibleName;
    const kind = VARIANT_NAMES[this.variant] ?? 'Chip';
    const head = name ? `${kind} "${name}"` : kind;
    const parts: string[] = [];
    if (this.isSelectable)
      parts.push(this.selected ? 'selected' : 'not selected');
    if (this.status) parts.push(`status ${this.status}`);
    if (this.count !== undefined) parts.push(`count ${this.count}`);
    if (this.safeHref !== undefined)
      parts.push(
        `link to ${this.safeHref}${this.isExternal ? ` (${this.externalLabel})` : ''}`,
      );
    if (this.isInvalid) parts.push('invalid');
    if (this.isDisabled) parts.push('disabled');
    else if (this.isReadonly) parts.push('read-only');
    if (this.reason && (this.isDisabled || this.isReadonly))
      parts.push(this.reason);
    if (this.hasTooltip) {
      const tipText = this.tooltipText;
      if (tipText) parts.push(`details: ${tipText}`);
    }
    const state = parts.length ? `: ${parts.join(', ')}` : '';
    const keys = this.keyHelp;
    return `${head}${state}.${keys ? ` ${keys}` : ''}`;
  }

  /** The keys that apply to this chip in its current state (see `CHIP_KEYMAP`). */
  get keymap(): readonly WarChipKeyBinding[] {
    const operable = !this.isDisabled && !this.isReadonly;
    return CHIP_KEYMAP.map((binding) =>
      binding.action === 'remove'
        ? { ...binding, keys: this.removeKeys }
        : binding,
    ).filter((binding) => {
      switch (binding.action) {
        case 'activate':
          return this.interactive && operable;
        case 'remove':
          return this.canRemove && operable && this.removeKeys.length > 0;
        default:
          return this.hasTooltip;
      }
    });
  }

  private keyLabel(binding: WarChipKeyBinding): string {
    return binding.keys.map(keyName).join(' or ');
  }

  /** Help text listing every key, for help screens and descriptions. */
  get keyHelp(): string {
    return this.keymap
      .map((binding) => `${this.keyLabel(binding)} ${binding.description}.`)
      .join(' ');
  }

  /** Every pointer-only action with the keys that replace it. */
  get keyboardAlternatives(): readonly {
    pointerAction: string;
    keys: readonly string[];
    label: string;
  }[] {
    return this.keymap.map((binding) => ({
      pointerAction: binding.pointerAction,
      keys: binding.keys.map(keyName),
      label: `${this.keyLabel(binding)} ${binding.description}`,
    }));
  }

  /** Name, value, position and state of the chip, as exposed to assistive technology. */
  get itemState(): {
    name: string;
    value: string;
    position: number | undefined;
    size: number | undefined;
    role: string;
    selected: boolean;
    disabled: boolean;
    readonly: boolean;
  } {
    const number = (name: string): number | undefined => {
      const value = Number(this.getAttribute(name));
      return Number.isInteger(value) && value > 0 ? value : undefined;
    };
    return {
      name: this.accessibleName,
      value: this.resolvedValue,
      position: number('aria-posinset'),
      size: number('aria-setsize'),
      role:
        this.variant === 'choice'
          ? 'radio'
          : this.safeHref
            ? 'link'
            : this.interactive
              ? 'button'
              : 'text',
      selected: this.selected,
      disabled: this.isDisabled,
      readonly: this.isReadonly,
    };
  }

  private textOfIds(ids: string | null | undefined): string {
    if (!ids) return '';
    const root = this.getRootNode() as Partial<Document>;
    if (typeof root.getElementById !== 'function') return '';
    return ids
      .split(/\s+/)
      .filter(Boolean)
      .map((id) => root.getElementById?.(id)?.textContent?.trim() ?? '')
      .filter(Boolean)
      .join(' ');
  }

  /** True when animations are off: `animated="false"`, `motion="reduce"`, test instantTransitions, or `auto` with the system preference. */
  get isMotionReduced(): boolean {
    if (!this.animated) return true;
    if (WarUITestMode.instantTransitions) return true;
    if (this.motion === 'reduce') return true;
    if (this.motion === 'full') return false;
    const win = this.ownerDocument.defaultView;
    return (
      typeof win?.matchMedia === 'function' &&
      win.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  private get position(): string {
    const { position, size } = this.itemState;
    return position && size ? `${position} of ${size}` : '';
  }

  /**
   * Queues a message for the shared polite live region. Messages sent within
   * 150 ms are grouped into one. Does nothing when `announce-level` is `off`.
   */
  announce(message: string): void {
    const text = message.trim().replace(/\.$/, '');
    if (!text || this.announceLevel === 'off') return;
    this.announceQueue.push(text);
    if (this.announceTimer !== undefined)
      this.activeClock.clearTimeout(this.announceTimer);
    this.announceTimer = this.activeClock.setTimeout(
      () => this.flushAnnouncements(),
      ANNOUNCE_GROUP_MS,
    );
  }

  private flushAnnouncements(): void {
    if (this.announceTimer !== undefined)
      this.activeClock.clearTimeout(this.announceTimer);
    this.announceTimer = undefined;
    const message = [...new Set(this.announceQueue)].join('. ');
    this.announceQueue = [];
    if (!message) return;
    if (this.isConnected) {
      this.live ??= new LiveRegionController(this, { debounce: 0 });
      this.live.announce(message);
    } else {
      // A removed chip still has to be heard: use a one-shot region owner.
      const ghost = new LiveRegionController(
        {
          ownerDocument: this.ownerDocument,
          isConnected: true,
          addController: () => undefined,
        } as unknown as ConstructorParameters<typeof LiveRegionController>[0],
        { debounce: 0 },
      );
      ghost.announce(message);
      setTimeout(() => ghost.hostDisconnected(), 1000);
    }
    this.emit('announce', { message });
  }

  /** Announcement text for the current verbosity: `brief` is the message, `verbose` adds position and purpose. */
  private verbose(message: string): string {
    if (this.announceLevel !== 'verbose') return message;
    return [message, this.position, this.accessibleDescription]
      .filter(Boolean)
      .join('. ');
  }

  private snapshot(): Record<string, string | number | boolean | undefined> {
    return {
      label: this.label,
      selected: this.selected,
      count: this.count,
      status: this.status,
      invalid: this.isInvalid,
      disabled: this.isDisabled,
      readonly: this.isReadonly,
    };
  }

  /**
   * Words for what changed since the last call (or since the chip first
   * rendered), for users who cannot see the change. Also stored in
   * `changeSummary` and announced politely unless `announce-level` is `off`
   * or `options.announce` is false.
   */
  describeChanges(options: { announce?: boolean } = {}): string {
    const now = this.snapshot();
    const before = this.baseline ?? now;
    const changes: string[] = [];
    if (before.label !== now.label)
      changes.push(
        `label changed from "${String(before.label)}" to "${String(now.label)}"`,
      );
    if (before.selected !== now.selected)
      changes.push(now.selected ? 'now selected' : 'no longer selected');
    if (before.count !== now.count) {
      if (typeof before.count === 'number' && typeof now.count === 'number') {
        const delta = now.count - before.count;
        changes.push(
          `count ${delta > 0 ? 'rose' : 'fell'} by ${Math.abs(delta)}, from ${before.count} to ${now.count}`,
        );
      } else {
        changes.push(
          now.count === undefined
            ? 'count removed'
            : `count is now ${now.count}`,
        );
      }
    }
    if (before.status !== now.status)
      changes.push(`status changed to ${String(now.status ?? 'none')}`);
    if (before.invalid !== now.invalid)
      changes.push(now.invalid ? 'now invalid' : 'no longer invalid');
    if (before.disabled !== now.disabled)
      changes.push(now.disabled ? 'now disabled' : 'enabled again');
    if (before.readonly !== now.readonly)
      changes.push(now.readonly ? 'now read-only' : 'editable again');
    const listed = changes.slice(0, MAX_LISTED_CHANGES);
    const more = changes.length - listed.length;
    const summary = changes.length
      ? `${this.accessibleName || 'Chip'}: ${listed.join('; ')}${more > 0 ? `; and ${more} more` : ''}.`
      : 'No changes.';
    this.baseline = now;
    this.changeSummary = summary;
    if (options.announce !== false) this.announce(summary);
    return summary;
  }

  /** Contrast analysis of the current custom `color`, or `undefined` when unset or invalid. */
  get colorContrast(): WarChipColorAnalysis | undefined {
    return this.resolvedColor;
  }

  private hasSlottedTooltip(): boolean {
    return [...this.children].some((child) => child.slot === 'tooltip');
  }

  private get hasTooltip(): boolean {
    return (
      Boolean(this.tooltip) ||
      this.hasSlottedTooltipContent ||
      this.hasSlottedTooltip()
    );
  }

  private get tooltipText(): string {
    const slotted = [...this.children]
      .filter((child) => child.slot === 'tooltip')
      .map((child) => child.textContent?.trim() ?? '')
      .filter(Boolean)
      .join(' ');
    return slotted || this.tooltip?.trim() || '';
  }

  private clearTooltipTimer(): void {
    if (this.tooltipTimer !== undefined) {
      this.activeClock.clearTimeout(this.tooltipTimer);
      this.tooltipTimer = undefined;
    }
  }

  private setTooltipOpen(open: boolean): void {
    if (this.tooltipOpen === open) return;
    this.tooltipOpen = open;
    if (open) {
      void this.updateComplete.then(() => {
        if (this.tooltipOpen) this.positionTooltip();
      });
    }
    this.emit('chip-tooltip-toggle', {
      open,
      placement: this.tooltipPlacement,
    });
  }

  private positionTooltip(): void {
    const tip = this.shadowRoot?.querySelector<HTMLElement>('[part="tooltip"]');
    const base = this.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
    const view = this.ownerDocument.defaultView;
    if (!tip || !base || !view) return;
    const popup = tip.getBoundingClientRect();
    const anchor = base.getBoundingClientRect();
    const below = view.innerHeight - anchor.bottom;
    const flipUp = popup.height > below && anchor.top > below;
    const overflowEnd =
      this.direction === 'rtl' ? popup.left < 0 : popup.right > view.innerWidth;
    this.tooltipPlacement = flipUp ? 'top' : 'bottom';
    if (flipUp) tip.setAttribute('data-placement', 'top');
    else tip.removeAttribute('data-placement');
    if (overflowEnd) tip.setAttribute('data-align', 'end');
    else tip.removeAttribute('data-align');
  }

  private syncTooltip(): void {
    this.clearTooltipTimer();
    const wantsOpen =
      this.hasTooltip &&
      !this.tooltipDismissed &&
      ((this.hovered && this.showOnHover) ||
        (this.focused && this.showOnFocus) ||
        this.touchTooltipOpen);
    if (!wantsOpen) {
      this.setTooltipOpen(false);
      return;
    }
    if (this.tooltipOpen) return;
    if (this.tooltipDelay > 0 && !this.touchTooltipOpen) {
      this.tooltipTimer = this.activeClock.setTimeout(() => {
        this.tooltipTimer = undefined;
        this.setTooltipOpen(true);
      }, this.tooltipDelay);
    } else {
      this.setTooltipOpen(true);
    }
  }

  private focused = false;

  private readonly handlePointerEnter = (): void => {
    this.hovered = true;
    this.syncTooltip();
  };

  private readonly handlePointerLeave = (): void => {
    this.hovered = false;
    if (!this.focused && !this.touchTooltipOpen) this.tooltipDismissed = false;
    this.syncTooltip();
  };

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (event.pointerType !== 'touch' || !this.hasTooltip || this.isDisabled)
      return;
    this.tooltipDismissed = false;
    this.touchTooltipOpen = !this.touchTooltipOpen;
    this.syncTooltip();
  };

  private readonly handleOutsideTooltip = (event: Event): void => {
    if (!event.composedPath().includes(this)) {
      this.touchTooltipOpen = false;
      this.syncTooltip();
    }
  };

  private readonly handleFocusIn = (): void => {
    this.focused = true;
    this.syncTooltip();
  };

  private readonly handleFocusOut = (): void => {
    this.focused = false;
    if (!this.hovered && !this.touchTooltipOpen) this.tooltipDismissed = false;
    this.syncTooltip();
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('variant'))
      this.variant = enumOr(this.variant, CHIP_VARIANTS, 'default');
    if (changed.has('size')) this.size = enumOr(this.size, CHIP_SIZES, 'md');
    if (changed.has('shape'))
      this.shape = enumOr(this.shape, CHIP_SHAPES, 'rounded');
    if (changed.has('theme')) {
      if (this.theme !== undefined)
        this.theme = enumOr(this.theme, CHIP_THEMES, undefined);
      this.syncScope(
        'data-war-theme',
        this.theme === 'auto' ? undefined : this.theme,
      );
    }
    if (changed.has('density')) {
      if (this.density !== undefined)
        this.density = enumOr(this.density, CHIP_DENSITIES, undefined);
      this.syncScope('data-war-density', this.density);
    }
    if (changed.has('tone') && this.tone !== undefined)
      this.tone = enumOr(this.tone, WAR_TONES, undefined);
    if (changed.has('color')) {
      if (this.color === undefined || this.color === '') {
        this.resolvedColor = undefined;
        if (this.color === '') this.color = undefined;
      } else {
        const raw = String(this.color);
        const analysis = parseChipColor(raw);
        if (!analysis) {
          this.resolvedColor = undefined;
          this.color = undefined;
          this.emit('chip-color-invalid', { color: raw });
        } else {
          this.resolvedColor = analysis;
          this.color = analysis.value;
          if (analysis.lowContrast && analysis.contrastRatio !== undefined) {
            this.emit('chip-color-contrast', {
              color: analysis.value,
              contrastRatio: analysis.contrastRatio,
              passesAA: false,
            });
            devWarn(
              'war-chip',
              `custom color "${analysis.value}" has low contrast (${analysis.contrastRatio}:1).`,
              WarChip.development || isDevMode(),
            );
          }
        }
      }
    }
    if (changed.has('tooltipDelay')) {
      const n = Number(this.tooltipDelay);
      this.tooltipDelay = Number.isFinite(n)
        ? Math.min(5000, Math.max(0, Math.round(n)))
        : 0;
    }
    if (changed.has('appearance') && this.appearance !== undefined)
      this.appearance = enumOr(this.appearance, WAR_APPEARANCES, undefined);
    if (changed.has('status') && this.status !== undefined) {
      const resolved = enumOr(this.status, STATUS_NAMES, undefined);
      if (resolved === undefined)
        this.warn(`invalid status "${String(this.status)}" ignored.`);
      this.status = resolved;
    }
    if (changed.has('bidi'))
      this.bidi = enumOr(this.bidi, CHIP_BIDI, 'isolate');
    if (changed.has('writingMode'))
      this.writingMode = enumOr(
        this.writingMode,
        CHIP_WRITING_MODES,
        'horizontal-tb',
      );
    if (changed.has('unitSystem') && this.unitSystem !== undefined)
      this.unitSystem = enumOr(this.unitSystem, CHIP_UNIT_SYSTEMS, undefined);
    if (changed.has('sampling')) {
      const resolved = enumOr(this.sampling, CHIP_SAMPLING_METHODS, 'cap');
      if (resolved !== this.sampling)
        this.warn(`invalid sampling "${String(this.sampling)}" fell back to "cap".`);
      this.sampling = resolved;
    }
    if (changed.has('resizeMode')) {
      const resolved = enumOr(this.resizeMode, CHIP_RESIZE_MODES, 'none');
      if (resolved !== this.resizeMode)
        this.warn(`invalid resizeMode "${String(this.resizeMode)}" fell back to "none".`);
      this.resizeMode = resolved;
      if (resolved !== 'adapt') this.compact = false;
    }
    if (changed.has('maxPoints')) {
      const limit = Number(this.maxPoints);
      this.maxPoints = Number.isFinite(limit) && limit > 0 ? Math.trunc(limit) : 0;
    }
    if (changed.has('minSize')) {
      const min = Number(this.minSize);
      this.minSize = Number.isFinite(min) && min > 0 ? min : 0;
    }
    if (changed.has('lazyParts')) {
      if (!this.lazyParts) {
        this.partsReady = true;
      } else if (!this.partsObserved) {
        this.partsReady = false;
      }
    }
    if (changed.has('messages')) {
      const valid: Record<string, Message> = {};
      const source = this.messages;
      if (typeof source === 'object' && source !== null) {
        for (const [key, message] of Object.entries(source)) {
          if (validateMessage(message).length === 0) valid[key] = message;
        }
      }
      this.catalog = valid;
    }
    if (changed.has('count')) {
      if (
        this.count === undefined ||
        this.count === null ||
        (this.count as unknown) === ''
      ) {
        this.invalidCount = false;
        this.count = undefined;
      } else {
        const raw = this.count as unknown;
        const normalized =
          typeof raw === 'string' ? normalizeDigits(raw.trim()) : raw;
        const parsed =
          typeof normalized === 'number'
            ? normalized
            : typeof normalized === 'string' && normalized !== ''
              ? Number(normalized)
              : NaN;
        if (
          isInvalidChipCount(normalized) ||
          !Number.isFinite(parsed) ||
          !Number.isInteger(parsed) ||
          parsed < 0
        ) {
          this.invalidCount = true;
          this.count = undefined;
          this.warn(`invalid count "${String(raw)}" ignored.`);
        } else {
          this.invalidCount = false;
          this.count = parsed;
        }
      }
    }
    if (changed.has('countMax')) {
      const max = Number(this.countMax);
      this.countMax = Number.isFinite(max) && max >= 0 ? Math.floor(max) : 99;
    }
    if (changed.has('avatar')) this.avatarFailed = false;
    if (changed.has('removeKeys'))
      this.removeKeys = Array.isArray(this.removeKeys)
        ? this.removeKeys.filter((key) => typeof key === 'string' && key)
        : [...DEFAULT_REMOVE_KEYS];
    if (changed.has('undoWindow')) {
      const undo = Number(this.undoWindow);
      this.undoWindow =
        Number.isFinite(undo) && undo > 0 ? Math.floor(undo) : 0;
    }
    if (changed.has('announceLevel'))
      this.announceLevel = enumOr(this.announceLevel, ANNOUNCE_LEVELS, 'off');
    if (changed.has('textAlternative'))
      this.textAlternative = enumOr(
        this.textAlternative,
        TEXT_ALTERNATIVES,
        'hidden',
      );
    if (changed.has('motion'))
      this.motion = enumOr(this.motion, MOTIONS, 'auto');
    if (
      changed.has('tooltip') ||
      changed.has('showOnFocus') ||
      changed.has('showOnHover')
    )
      this.syncTooltip();
    if (!this.hasUpdated) this.hasMenuContent = this.hasSlottedMenu();
    if (changed.has('value')) {
      const raw: unknown = this.value;
      if (typeof raw === 'number' || typeof raw === 'bigint')
        this.value = Number.isFinite(Number(raw)) ? String(raw) : '';
      else if (raw !== null && typeof raw === 'object') {
        this.data ??= raw;
        this.value = '';
      } else if (typeof raw !== 'string') this.value = '';
    }
    if (changed.has('menu') && !this.menu) this.setMenuOpen(false);
  }

  /** True when the chip shows a remove button and reacts to the remove keys. */
  get canRemove(): boolean {
    return this.variant === 'input' || this.removable;
  }

  private removeTimer: unknown;

  private clearRemoveTimer(): void {
    if (this.removeTimer !== undefined) {
      this.activeClock.clearTimeout(this.removeTimer);
      this.removeTimer = undefined;
    }
  }

  private hasSlottedMenu(): boolean {
    return [...this.children].some((child) => child.slot === 'menu');
  }

  override disconnectedCallback(): void {
    this.ownerDocument.removeEventListener('click', this.handleOutsideClick);
    this.ownerDocument.removeEventListener(
      'pointerdown',
      this.handleOutsideTooltip,
    );
    this.clearTooltipTimer();
    this.clearRemoveTimer();
    this.unbindObservers();
    this.menuOpen = false;
    this.tooltipOpen = false;
    this.touchTooltipOpen = false;
    super.disconnectedCallback();
  }

  protected override firstUpdated(): void {
    this.baseline = this.snapshot();
    this.wasInvalid = this.isInvalid;
  }

  private wasInvalid: boolean | undefined;

  protected override updated(changed: PropertyValues<this>): void {
    this.toggleAttribute('data-invalid', this.isInvalid);
    const invalid = this.isInvalid;
    if (this.wasInvalid !== undefined && invalid && !this.wasInvalid)
      this.announce(this.verbose(`${this.accessibleName} is invalid`));
    this.wasInvalid = invalid;
    if ((changed as PropertyValues).has('menuOpen')) {
      this.ownerDocument.removeEventListener('click', this.handleOutsideClick);
      if (this.menuOpen)
        this.ownerDocument.addEventListener('click', this.handleOutsideClick);
    }
    if ((changed as PropertyValues).has('tooltipOpen')) {
      this.ownerDocument.removeEventListener(
        'pointerdown',
        this.handleOutsideTooltip,
      );
      if (this.tooltipOpen && this.touchTooltipOpen) {
        this.ownerDocument.addEventListener(
          'pointerdown',
          this.handleOutsideTooltip,
        );
      }
    }
    if (
      changed.has('menu') &&
      this.menu &&
      !this.hasMenuContent &&
      !this.hasSlottedMenu()
    ) {
      devWarn(
        'war-chip',
        'the menu attribute needs content in the menu slot; no actions button is shown.',
        WarChip.development || isDevMode(),
      );
    }
    this.syncStates();
    this.syncLocale();
    this.setAttribute('data-health', this.health);
    this.toggleAttribute('data-compact', this.compact);
    this.toggleAttribute('data-no-animate', !this.animated);
    if (
      changed.has('lazyParts') ||
      changed.has('resizeMode') ||
      changed.has('minSize') ||
      (changed as PropertyValues).has('partsReady')
    ) {
      this.bindObservers();
    }
    if (
      (changed.has('label') ||
        changed.has('clickable') ||
        changed.has('variant') ||
        changed.has('ariaLabelText') ||
        changed.has('ariaLabelledbyIds')) &&
      (this.interactive || this.variant === 'input') &&
      !this.accessibleName
    ) {
      devWarn(
        'war-chip',
        'an interactive chip requires a label or text content as its accessible name.',
        WarChip.development || isDevMode(),
      );
    }
  }

  /** Loads the catalog of the locale in use and reports locale or direction changes once. */
  private syncLocale(): void {
    const locale = this.effectiveLocale;
    const direction = this.resolvedDirection;
    if (locale !== this.loadedFor) {
      this.loadedFor = locale;
      void chipMessages.load(locale).then(
        () => {
          if (this.isConnected && this.loadedFor === locale)
            this.requestUpdate();
        },
        () => {
          /* the English catalog stays available */
        },
      );
    }
    const key = `${locale}|${direction}`;
    const previous = this.announced;
    this.announced = key;
    if (previous !== undefined && previous !== key)
      this.emit<WarChipLocaleChange>('localechange', { locale, direction });
  }

  private get interactive(): boolean {
    return (
      this.clickable ||
      this.isSelectable ||
      this.variant === 'suggestion' ||
      this.safeHref !== undefined
    );
  }

  private deselectPeers(): void {
    const root = this.getRootNode() as Document | ShadowRoot | HTMLElement;
    const scope = this.name ? root : this.parentElement;
    const chips = scope?.querySelectorAll('war-chip') ?? [];
    for (const chip of chips) {
      if (
        chip !== this &&
        chip instanceof WarChip &&
        chip.variant === 'choice' &&
        chip.name === this.name
      ) {
        chip.selected = false;
      }
    }
  }

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.fromMenu(event)) return;
    if (this.isDisabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (this.isReadonly) {
      // Read-only chips stay focusable and readable but never act.
      event.preventDefault();
      return;
    }
    if (!this.interactive) return;
    const value = this.resolvedValue;
    if (
      !this.emit(
        'click',
        { variant: this.variant, value, data: this.data },
        { cancelable: true },
      )
    ) {
      event.preventDefault();
      return;
    }
    this.interact('click');
    if (this.isSelectable) {
      const next = !this.selected;
      if (!next && this.required && this.variant === 'choice') return;
      if (
        !this.emit(
          'change',
          { selected: next, value, data: this.data },
          { cancelable: true },
        )
      )
        return;
      this.selected = next;
      this.interact(next ? 'select' : 'deselect');
      if (next && this.variant === 'choice') this.deselectPeers();
      this.announce(
        this.verbose(
          `${this.accessibleName} ${next ? 'selected' : 'not selected'}`,
        ),
      );
    }
    if (this.variant === 'suggestion')
      this.emit('suggest', { value, data: this.data });
  };

  /** Reports a content-free interaction to the host; a throwing host listener never breaks the chip. */
  private interact(action: string): void {
    try {
      this.emit('interaction', {
        component: 'war-chip',
        action,
        variant: this.variant,
      });
    } catch {
      /* host listener failed; the chip keeps working */
    }
  }

  private readonly handleRemove = (event: MouseEvent): void => {
    event.stopPropagation();
    this.requestRemove();
  };

  /** The chip that should take focus when this one is removed: next, else previous. */
  private neighbourChip(): WarChip | undefined {
    const siblings = [...(this.parentElement?.children ?? [])].filter(
      (node): node is WarChip =>
        node instanceof WarChip &&
        !node.hasAttribute('data-war-overflow') &&
        node.firstFocusable() !== null,
    );
    const index = siblings.indexOf(this);
    return siblings[index + 1] ?? siblings[index - 1];
  }

  private requestRemove(): void {
    if (this.isDisabled || this.isReadonly) return;
    const doc = this.ownerDocument;
    const hadFocus = doc.activeElement === this;
    const neighbour = hadFocus ? this.neighbourChip() : undefined;
    const name = this.accessibleName;
    if (this.pendingRemoval || this.hasAttribute('data-removing')) return;
    const proceeded = this.emit(
      'remove',
      { value: this.resolvedValue, label: this.label, data: this.data },
      { cancelable: true },
    );
    if (!proceeded) return;
    this.interact('remove');
    this.announce(this.verbose(`${name} removed`));
    if (this.removable && this.variant !== 'input') {
      if (this.undoWindow > 0) this.startUndoWindow();
      else this.leave();
      return;
    }
    if (!hadFocus || !neighbour) return;
    // Never leave focus on a removed element: hand it to a neighbour once the
    // consumer has removed the chip (synchronously or on the next task).
    const restore = (): void => {
      const active = doc.activeElement;
      if (!this.isConnected && (!active || active === doc.body))
        neighbour.focus();
    };
    queueMicrotask(restore);
    setTimeout(restore, 0);
  }

  private get holdsFocus(): boolean {
    return (
      this.shadowRoot?.activeElement != null ||
      this.ownerDocument.activeElement === this
    );
  }

  private startUndoWindow(): void {
    const hadFocus = this.holdsFocus;
    this.pendingRemoval = true;
    if (hadFocus) void this.updateComplete.then(() => this.focus());
    this.clearRemoveTimer();
    this.removeTimer = this.activeClock.setTimeout(
      () => this.leave(),
      this.undoWindow,
    );
  }

  /** Moves focus to the next focusable chip (else previous) and animates away. */
  private leave(): void {
    this.clearRemoveTimer();
    if (this.holdsFocus) this.neighbourChip()?.focus();
    this.setAttribute('data-removing', '');
    this.removeTimer = this.activeClock.setTimeout(
      () => {
        this.removeTimer = undefined;
        this.emit('removed', {
          value: this.resolvedValue,
          label: this.label,
        });
        this.remove();
      },
      this.isMotionReduced ? 0 : REMOVE_ANIMATION_MS,
    );
  }

  private undoRemoval(): void {
    if (!this.pendingRemoval) return;
    this.clearRemoveTimer();
    this.pendingRemoval = false;
    this.emit('undo', { value: this.resolvedValue, label: this.label });
    void this.updateComplete.then(() => this.focus());
  }

  private readonly handlePin = (event: MouseEvent): void => {
    event.stopPropagation();
    if (this.isDisabled || this.isReadonly) return;
    const next = !this.pinned;
    const proceed = this.emit(
      'pin',
      {
        value: this.resolvedValue,
        label: this.label,
        data: this.data,
        pinned: next,
      },
      { cancelable: true },
    );
    if (!proceed) return;
    this.pinned = next;
    this.interact(next ? 'pin' : 'unpin');
  };

  private get menuButton(): HTMLElement | null {
    return (
      this.shadowRoot?.querySelector<HTMLElement>('[part="menu-button"]') ??
      null
    );
  }

  private get menuItems(): HTMLElement[] {
    return [...this.children].filter(
      (item): item is HTMLElement =>
        item instanceof HTMLElement &&
        item.slot === 'menu' &&
        !item.hasAttribute('disabled') &&
        item.getAttribute('aria-disabled') !== 'true',
    );
  }

  private setMenuOpen(
    open: boolean,
    focus: 'first' | 'last' | false = false,
  ): void {
    if (this.menuOpen === open) return;
    this.menuOpen = open;
    this.emit('menu-toggle', { open });
    if (open) {
      this.interact('menu-open');
      void this.updateComplete.then(() => {
        this.positionMenu();
        const items = this.menuItems;
        if (focus !== false)
          (focus === 'last' ? items.at(-1) : items[0])?.focus();
      });
    }
  }

  /** Flips the popup above the chip, or aligns it to the other edge, when it would leave the viewport. */
  private positionMenu(): void {
    const menu = this.shadowRoot?.querySelector<HTMLElement>('[part="menu"]');
    const base = this.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
    const view = this.ownerDocument.defaultView;
    if (!menu || !base || !view) return;
    const popup = menu.getBoundingClientRect();
    const anchor = base.getBoundingClientRect();
    const below = view.innerHeight - anchor.bottom;
    const flipUp = popup.height > below && anchor.top > below;
    const overflowEnd =
      this.direction === 'rtl' ? popup.left < 0 : popup.right > view.innerWidth;
    if (flipUp) menu.setAttribute('data-placement', 'top');
    else menu.removeAttribute('data-placement');
    if (overflowEnd) menu.setAttribute('data-align', 'end');
    else menu.removeAttribute('data-align');
  }

  private readonly handleOutsideClick = (event: Event): void => {
    if (!event.composedPath().includes(this)) this.setMenuOpen(false);
  };

  private readonly handleMenuButtonClick = (): void => {
    if (this.isDisabled || this.isReadonly) return;
    this.setMenuOpen(!this.menuOpen, 'first');
  };

  private readonly handleMenuButtonKeydown = (event: KeyboardEvent): void => {
    if (this.isDisabled || this.isReadonly) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.setMenuOpen(true, event.key === 'ArrowUp' ? 'last' : 'first');
    }
  };

  /** Listens on the host: slotted items are light DOM children, so the events reach it in every engine. */
  private readonly handleMenuKeydown = (event: KeyboardEvent): void => {
    const items = this.menuItems;
    const path = event.composedPath();
    const current = items.findIndex((item) => path.includes(item));
    if (!this.menuOpen || current < 0) return;
    if (event.key === 'Escape' || event.key === 'Tab') {
      if (event.key === 'Escape') event.preventDefault();
      this.setMenuOpen(false);
      if (event.key === 'Escape') this.menuButton?.focus();
      return;
    }
    let next: number;
    if (event.key === 'ArrowDown') next = (current + 1) % items.length;
    else if (event.key === 'ArrowUp')
      next = (current <= 0 ? items.length : current) - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = items.length - 1;
    else return;
    event.preventDefault();
    items[next]?.focus();
  };

  /** True for events that come from the actions button or its popup. */
  private fromMenu(event: Event): boolean {
    return event
      .composedPath()
      .some(
        (node) =>
          node instanceof HTMLElement &&
          (node.getAttribute('part') === 'menu' ||
            node.getAttribute('part') === 'menu-button'),
      );
  }

  private readonly handleMenuClick = (event: MouseEvent): void => {
    const item = this.menuItems.find((candidate) =>
      event.composedPath().includes(candidate),
    );
    if (!item) return;
    const action =
      item.dataset.action ??
      item.getAttribute('value') ??
      (item.textContent?.trim() || '');
    this.emit('menu-select', {
      action,
      value: this.resolvedValue,
      data: this.data,
    });
    this.interact('menu-select');
    this.setMenuOpen(false);
    this.menuButton?.focus();
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (this.pendingRemoval) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        this.undoRemoval();
      }
      return;
    }
    if (this.fromMenu(event)) return;
    // Browser and OS shortcuts, IME composition and handled events are left alone.
    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    )
      return;
    const binding = this.keymap.find(
      (item) => item.action !== 'focus' && item.keys.includes(event.key),
    );
    if (!binding) return;
    const detail = {
      key: event.key,
      action: binding.action,
      variant: this.variant,
    };
    if (binding.action === 'dismiss') {
      if (!this.tooltipOpen) return;
      this.tooltipDismissed = true;
      this.touchTooltipOpen = false;
      this.syncTooltip();
      event.stopPropagation();
      this.emit('key', detail);
    } else if (binding.action === 'activate') {
      // The native button or link performs the action; only report it.
      const target = event.target as HTMLElement | null;
      if (!event.repeat && target?.getAttribute('part') === 'control')
        this.emit('key', detail);
    } else {
      event.preventDefault();
      if (event.repeat) return; // A held key removes one chip, not all.
      this.emit('key', detail);
      this.requestRemove();
    }
  };

  private get budget(): number {
    const value = Number(this.renderBudget);
    return Number.isFinite(value) && value > 0
      ? value
      : DEFAULT_CHIP_RENDER_BUDGET_MS;
  }

  /** Render timing counters since the chip was created. */
  get perf(): WarChipPerf {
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

  protected override shouldUpdate(changed: PropertyValues<this>): boolean {
    if (!this.paused) {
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

  /** Suspends rendering work; changes made while paused apply together on `resume()`. */
  pause(): void {
    this.paused = true;
    this.setAttribute('paused', '');
  }

  /** Resumes rendering and flushes changes coalesced while paused in one render. */
  resume(): void {
    this.paused = false;
    this.removeAttribute('paused');
    this.requestUpdate();
  }

  /** Applies multiple property changes in one batched render; unknown keys are ignored. */
  updateData(changes: Readonly<Record<string, unknown>>): Promise<boolean> {
    const known = WarChip.properties as Record<string, { state?: boolean }>;
    for (const [name, value] of Object.entries(changes)) {
      if (known[name] && !known[name].state)
        (this as unknown as Record<string, unknown>)[name] = value;
      else this.warn(`updateData ignored unknown property "${name}".`);
    }
    return this.updateComplete;
  }

  /** Removes the chip, clears timers/observers/logs and restores focus to `focusReturn`. */
  destroy(): void {
    let focused = this.holdsFocus;
    if (!focused) {
      try {
        focused = this.matches(':focus-within');
      } catch {
        focused = false;
      }
    }
    this.clearTooltipTimer();
    this.clearRemoveTimer();
    if (this.announceTimer !== undefined) {
      this.activeClock.clearTimeout(this.announceTimer);
      this.announceTimer = undefined;
    }
    this.announceQueue = [];
    this.remove();
    this.unbindObservers();
    this.log.clear();
    this.warnings.clear();
    if (focused && this.focusReturn?.isConnected) this.focusReturn.focus();
  }

  /** Counters of the shared resize and visibility observers across all chips. */
  static observerStats(): ReturnType<typeof sharedChipObserverStats> {
    return sharedChipObserverStats();
  }

  /** Reference states for visual regression and accessibility suites. */
  static get referenceStates(): readonly WarChipReferenceState[] {
    return WAR_CHIP_REFERENCE_STATES;
  }

  private bindObservers(): void {
    this.unbindObservers();
    if (!this.isConnected) return;
    if (this.lazyParts && !this.partsReady) {
      this.stopVisible = observeChipVisibility(this, (visible) => {
        if (visible) {
          this.partsObserved = true;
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
    if (this.resizeMode === 'observe' || this.resizeMode === 'adapt') {
      this.stopSize = observeChipSize(this, (size) => {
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
  }

  private unbindObservers(): void {
    this.stopVisible?.();
    this.stopVisible = undefined;
    this.stopSize?.();
    this.stopSize = undefined;
  }

  /** Current view/data health state: `ready`, `empty`, `loading`, `partial`, `invalid` or `error`. */
  get health(): WarChipHealth {
    if (this.errorInfo) return 'error';
    if (this.loading) return 'loading';
    if (this.isInvalid || this.invalidCount) return 'invalid';
    if (this.partial) return 'partial';
    if (!this.label.trim() && !this.status && !this.textContent?.trim())
      return 'empty';
    return 'ready';
  }

  /** Last contained runtime fault, or `undefined` when healthy. */
  get errorState(): WarChipErrorState | undefined {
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
    this.announce(this.verbose(`Error in ${this.accessibleName || 'chip'}: ${message}`));
    if (!same) {
      this.emit<WarChipErrorDetail>('chip-error', {
        source: fault.source,
        message,
        error: fault.error,
        recoverable: true,
      });
    }
  }

  /** Reports an external/handler fault into the chip error boundary so it stays recoverable. */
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
    return (feature.state as WarChipFeatureState) === 'ready';
  }

  /** Returns the loaded module/value for a feature, or `undefined` if not ready. */
  getFeatureResult(name: string): unknown {
    const feature = this.features.get(name);
    return feature?.state === 'ready' ? feature.result : undefined;
  }

  /** Metadata for all registered lazy features. */
  get featureList(): WarChipFeature[] {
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
  get eventLog(): readonly WarChipLogEntry[] {
    return this.log.entries;
  }

  private get isCountSummarised(): boolean {
    return (
      this.count !== undefined &&
      this.maxPoints > 0 &&
      this.count > this.maxPoints
    );
  }

  /** Complete plain-object snapshot of the chip's public state for tests and diagnostics. */
  getState(): WarChipSnapshot {
    return {
      health: this.health,
      label: this.label,
      value: this.resolvedValue,
      variant: this.variant,
      size: this.size,
      status: this.status,
      count: this.count,
      selected: this.selected,
      disabled: this.isDisabled,
      readonly: this.isReadonly,
      invalid: this.isInvalid || this.invalidCount,
      loading: this.loading,
      partial: this.partial,
      paused: this.paused,
      pinned: this.pinned,
      menuOpen: this.menuOpen,
      tooltipOpen: this.tooltipOpen,
      summarised: this.isCountSummarised,
      compact: this.compact,
      partsReady: this.partsReady,
      connected: this.isConnected,
      locale: this.effectiveLocale,
      direction: this.resolvedDirection,
      error: this.errorInfo,
      features: this.featureList,
      perf: this.perf,
    };
  }

  /**
   * Local-only diagnostics snapshot (timings, events, warnings and state).
   * Never sends data anywhere; warnings are collected only when diagnostics are enabled.
   */
  diagnostics(options: { emit?: boolean } = {}): WarChipDiagnostics {
    const report: WarChipDiagnostics = {
      perf: this.perf,
      events: this.log.entries,
      warnings: this.diagnosticsOn ? this.warnings.entries : [],
      state: this.getState(),
      localOnly: true,
      enabled: this.diagnosticsOn,
    };
    if (options.emit && this.diagnosticsOn)
      this.emit('chip-diagnostics', report);
    return report;
  }

  private renderLeading() {
    const statusDef = this.status ? STATUSES[this.status] : undefined;
    const initial = [...this.label.trim()][0]?.toUpperCase() ?? '';
    const avatarUrl =
      this.partsReady || !this.lazyParts
        ? safeUrl(this.avatar, this.ownerDocument, IMAGE_PROTOCOLS)
        : undefined;
    return html`
      ${
        this.variant === 'filter'
          ? html`<span
              part="check"
              aria-hidden="true"
              ?data-hidden=${!this.selected}
              >✓</span
            >`
          : nothing
      }
      ${
        statusDef
          ? html`<span part="status" aria-hidden="true"
              >${statusDef.glyph}</span
            >`
          : nothing
      }
      ${
        this.loading
          ? html`<span
              part="loading"
              data-testid=${ifDefined(this.testId('loading'))}
              role="status"
              aria-live="polite"
              aria-label="Loading"
              >…</span
            >`
          : nothing
      }
      <span part="icon"><slot name="icon"></slot></span>
      <span part="avatar"
        ><slot name="avatar"
          >${
            avatarUrl && !this.avatarFailed
              ? html`<img
                  src=${avatarUrl}
                  alt=""
                  @error=${() => {
                    this.avatarFailed = true;
                  }}
                />`
              : this.avatar !== undefined
                ? html`<span aria-hidden="true">${initial}</span>`
                : nothing
          }</slot
        ></span
      >
    `;
  }

  private renderContents() {
    const statusName = this.status;
    const statusText = statusName
      ? this.t(`status${statusName[0]?.toUpperCase()}${statusName.slice(1)}`)
      : undefined;
    let formattedLabel = this.label;
    if (this.labelFormatter && this.label) {
      try {
        formattedLabel = String(this.labelFormatter(this.label));
        this.lastGoodLabel = formattedLabel;
      } catch (error) {
        this.recordFault('labelFormatter', error);
        formattedLabel = this.lastGoodLabel ?? this.label;
      }
    } else if (this.label) {
      this.lastGoodLabel = this.label;
    }
    const health = this.health;
    const fallbackText =
      health === 'invalid' && this.invalidContent
        ? this.invalidContent
        : health === 'empty' && this.emptyContent
          ? this.emptyContent
          : health === 'loading'
            ? 'Loading…'
            : '';
    const text = formattedLabel || statusText || fallbackText;
    const showStatusText =
      statusName !== undefined &&
      ![statusName, statusText?.toLowerCase()].includes(
        this.label.toLowerCase(),
      );
    const count = this.count;
    const displayedLabel =
      this.abbreviate && this.abbreviate > 0
        ? abbreviateChipLabel(text, this.abbreviate, this.effectiveLocale)
        : text;
    const finalLabel = this.pseudoLocale
      ? toPseudoLocale(displayedLabel)
      : displayedLabel;
    const formattedDate = this.formattedDate;
    let shown: string | undefined;
    let countSummarised = false;
    let countSummaryExact: string | undefined;
    if (count !== undefined) {
      if (this.formatter) {
        try {
          shown = String(this.formatter(count));
          this.lastGoodCountText = shown;
        } catch (error) {
          this.recordFault('formatter', error);
          shown = this.lastGoodCountText ?? this.formatCountText(count);
        }
      } else if (this.maxPoints > 0 && count > this.maxPoints) {
        const summary = summariseChipCount(count, {
          maxPoints: this.maxPoints,
          sampling: this.windowing ? 'window' : this.sampling,
          locale: this.effectiveLocale,
        });
        shown = summary.text;
        countSummarised = summary.summarised;
        countSummaryExact = summary.exact;
      } else {
        shown =
          count > this.countMax
            ? `${this.formatCountText(this.countMax)}+`
            : this.formatCountText(count);
      }
    }
    const inlineStateMessage =
      health === 'invalid' &&
      this.invalidContent &&
      Boolean(formattedLabel || statusText)
        ? this.invalidContent
        : health === 'partial'
          ? (this.partialContent ?? 'Partial data')
          : undefined;
    return html`
      ${this.renderLeading()}
      <span part="content">
        <span
          part="label"
          data-testid=${ifDefined(this.testId('label'))}
          title=${ifDefined(this.tooltip ? undefined : text || undefined)}
          dir=${ifDefined(this.bidi === 'none' ? undefined : 'auto')}
          data-bidi=${this.bidi}
          >${
            showStatusText && this.label
              ? html`<span class="sr-only">${statusText}: </span>`
              : nothing
          }<slot name="label">${finalLabel}</slot><slot></slot
        ></span>
        ${
          this.compact
            ? nothing
            : html`<span part="secondary"
                ><slot name="secondary">${formattedDate ?? ''}</slot></span
              >`
        }
      </span>
      ${
        this.compact
          ? nothing
          : html`<span part="trailing"><slot name="trailing"></slot></span>`
      }
      ${
        inlineStateMessage
          ? html`<span
              part="state-message"
              data-testid=${ifDefined(this.testId('stateMessage'))}
              role="status"
              aria-live="polite"
              >${inlineStateMessage}</span
            >`
          : nothing
      }
      ${
        this.hasLoadingFeature
          ? html`<span
              part="feature-placeholder"
              data-testid=${ifDefined(this.testId('featurePlaceholder'))}
              role="status"
              aria-live="polite"
              >Loading…</span
            >`
          : nothing
      }
      ${
        this.reason && (this.isDisabled || this.isReadonly)
          ? html`<span class="sr-only"> (${this.reason})</span>`
          : nothing
      }
      ${
        this.error
          ? html`<span class="sr-only"> (${this.error})</span>`
          : nothing
      }
      ${
        shown !== undefined && count !== undefined
          ? html`<span
                part="count"
                data-testid=${ifDefined(this.testId('count'))}
                ?data-summarised=${countSummarised}
                title=${this.t('items', { count })}
                >${shown}</span
              >${
                countSummarised && countSummaryExact
                  ? html`<span class="sr-only">
                      (${countSummaryExact} total)</span
                    >`
                  : nothing
              }`
          : nothing
      }
    `;
  }

  private renderPending() {
    const name = this.label || this.resolvedValue;
    return html`<span
      part="base"
      role="status"
      aria-live="polite"
      data-pending
      @keydown=${this.handleKeydown}
    >
      <span part="undo-text">${name} ${this.removedLabel}</span>
      <button
        part="undo"
        type="button"
        aria-label=${`${this.undoLabel} ${name}`.trim()}
        @click=${() => this.undoRemoval()}
      >
        ${this.undoLabel}
      </button>
    </span>`;
  }

  override render() {
    if (this.pendingRemoval) return this.renderPending();
    const href = this.safeHref;
    const contents = this.renderContents();
    const invalid = this.isInvalid;
    const explicitName =
      this.textOfIds(this.ariaLabelledbyIds) ||
      this.ariaLabelText?.trim() ||
      undefined;
    const descId = `war-chip-${this.uid}-description`;
    const tipId = `war-chip-${this.uid}-tooltip`;
    const altId = `war-chip-${this.uid}-text`;
    const description = this.accessibleDescription;
    const showText = this.textAlternative !== 'hidden';
    const hasTip = this.hasTooltip;
    const describedBy =
      [showText ? altId : '', description ? descId : '', hasTip ? tipId : '']
        .filter(Boolean)
        .join(' ') || undefined;
    let control;
    if (href !== undefined) {
      const external = this.isExternal;
      control = html`<a
        part="control"
        data-testid=${ifDefined(this.testId('control'))}
        aria-label=${ifDefined(explicitName)}
        aria-describedby=${ifDefined(describedBy)}
        aria-busy=${ifDefined(this.loading ? 'true' : undefined)}
        href=${ifDefined(this.isDisabled ? undefined : href)}
        target=${ifDefined(this.target)}
        rel=${ifDefined(
          this.rel ??
            (this.target === '_blank' ? 'noopener noreferrer' : undefined),
        )}
        role=${ifDefined(this.isDisabled ? 'link' : undefined)}
        tabindex=${ifDefined(this.isDisabled || !this.rovingTabStop ? -1 : undefined)}
        aria-disabled=${ifDefined(this.isDisabled ? 'true' : undefined)}
        data-external=${ifDefined(external ? '' : undefined)}
        >${contents}${
          external
            ? html`<span class="sr-only">
                (${this.externalLabel ?? this.t('externalLink')})</span
              >`
            : nothing
        }</a
      >`;
    } else if (this.interactive) {
      const choice = this.variant === 'choice';
      control = html`<button
        part="control"
        data-testid=${ifDefined(this.testId('control'))}
        type="button"
        role=${ifDefined(choice ? 'radio' : undefined)}
        aria-label=${ifDefined(explicitName)}
        aria-describedby=${ifDefined(describedBy)}
        aria-busy=${ifDefined(this.loading ? 'true' : undefined)}
        tabindex=${ifDefined(this.rovingTabStop ? undefined : -1)}
        ?disabled=${this.isDisabled}
        aria-pressed=${ifDefined(this.isSelectable && !choice ? String(this.selected) : undefined)}
        aria-checked=${ifDefined(choice ? String(this.selected) : undefined)}
        aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
      >
        ${contents}
      </button>`;
    } else {
      const labelled = Boolean(explicitName || describedBy);
      control = html`<span
        part="control"
        data-testid=${ifDefined(this.testId('control'))}
        role=${ifDefined(labelled ? 'group' : undefined)}
        tabindex=${ifDefined(hasTip && !this.isDisabled ? 0 : undefined)}
        aria-label=${ifDefined(explicitName)}
        aria-describedby=${ifDefined(describedBy)}
        aria-busy=${ifDefined(this.loading ? 'true' : undefined)}
        aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
        >${contents}</span
      >`;
    }
    const colorInfo = this.resolvedColor;
    const customColorStyle = colorInfo
      ? `--war-chip-custom-fill: ${colorInfo.value}`
      : undefined;
    const renderHeavyParts = !this.lazyParts || this.partsReady;
    return html`<span
        part="base"
        data-testid=${ifDefined(this.testId('base'))}
        style=${ifDefined(customColorStyle)}
        ?data-custom-color=${Boolean(colorInfo)}
        data-custom-tone=${ifDefined(colorInfo?.foregroundTone)}
        ?data-low-contrast=${Boolean(colorInfo?.lowContrast)}
        @mouseenter=${this.handlePointerEnter}
        @mouseleave=${this.handlePointerLeave}
        @pointerdown=${this.handlePointerDown}
        @focusin=${this.handleFocusIn}
        @focusout=${this.handleFocusOut}
        dir=${this.resolvedDirection}
        lang=${ifDefined(this.ownLocale)}
        title=${ifDefined(
          this.reason && (this.isDisabled || this.isReadonly)
            ? this.reason
            : this.error || undefined,
        )}
        ?data-disabled=${this.isDisabled}
        ?data-readonly=${this.isReadonly}
        @click=${this.handleClick}
        @keydown=${this.handleKeydown}
      >
        ${control}
        ${
          this.errorInfo
            ? html`<span class="sr-only" role="alert"
                  >${this.errorInfo.message}</span
                ><button
                  part="retry"
                  data-testid=${ifDefined(this.testId('retry'))}
                  type="button"
                  aria-label="Retry"
                  @click=${(event: MouseEvent) => {
                    event.stopPropagation();
                    this.retry();
                  }}
                >
                  Retry
                </button>`
            : nothing
        }
        ${
          this.canRemove && !this.isReadonly
            ? html`<button
                part="remove"
                data-testid=${ifDefined(this.testId('remove'))}
                type="button"
                ?disabled=${this.isDisabled}
                tabindex=${ifDefined(this.rovingTabStop ? undefined : -1)}
                aria-label=${`${this.removeLabel ?? this.t('remove')} ${this.label}`.trim()}
                @click=${this.handleRemove}
              >
                <span aria-hidden="true">✕</span>
              </button>`
            : nothing
        }
        ${
          this.pinnable && !this.isReadonly
            ? html`<button
                part="pin"
                data-testid=${ifDefined(this.testId('pin'))}
                type="button"
                ?disabled=${this.isDisabled}
                tabindex=${ifDefined(this.rovingTabStop ? undefined : -1)}
                aria-pressed=${String(this.pinned)}
                aria-label=${`${this.pinned ? this.unpinLabel : this.pinLabel} ${this.label}`.trim()}
                @click=${this.handlePin}
              >
                <span aria-hidden="true">${this.pinned ? '★' : '☆'}</span>
              </button>`
            : nothing
        }
        ${
          this.menu && this.hasMenuContent && !this.isReadonly
            ? html`<button
                part="menu-button"
                data-testid=${ifDefined(this.testId('menuButton'))}
                type="button"
                ?disabled=${this.isDisabled}
                tabindex=${ifDefined(this.rovingTabStop ? undefined : -1)}
                aria-haspopup="menu"
                aria-expanded=${this.menuOpen ? 'true' : 'false'}
                aria-label=${`${this.menuLabel} ${this.label}`.trim()}
                @click=${this.handleMenuButtonClick}
                @keydown=${this.handleMenuButtonKeydown}
              >
                <span aria-hidden="true">⋯</span>
              </button>`
            : nothing
        }
        ${
          renderHeavyParts
            ? html`<div
                part="menu"
                data-testid=${ifDefined(this.testId('menu'))}
                role="menu"
                aria-label=${`${this.menuLabel} ${this.label}`.trim()}
                ?hidden=${!(this.menu && this.menuOpen)}
              >
                <slot
                  name="menu"
                  @slotchange=${() => {
                    this.hasMenuContent = this.hasSlottedMenu();
                  }}
                ></slot>
              </div>`
            : nothing
        }
        ${
          renderHeavyParts
            ? hasTip
              ? html`<span
                  part="tooltip"
                  data-testid=${ifDefined(this.testId('tooltip'))}
                  id=${tipId}
                  role="tooltip"
                  ?hidden=${!this.tooltipOpen}
                  ><slot
                    name="tooltip"
                    @slotchange=${() => {
                      this.hasSlottedTooltipContent = this.hasSlottedTooltip();
                      this.syncTooltip();
                    }}
                    >${this.tooltip ?? ''}</slot
                  ></span
                >`
              : html`<span hidden
                  ><slot
                    name="tooltip"
                    @slotchange=${() => {
                      this.hasSlottedTooltipContent = this.hasSlottedTooltip();
                    }}
                  ></slot
                ></span>`
            : nothing
        }
      </span>
      ${
        description
          ? html`<span class="sr-only" id=${descId}>${description}</span>`
          : nothing
      }
      ${
        showText
          ? html`<span
              part="text-alternative"
              id=${altId}
              class=${this.textAlternative === 'assistive' ? 'sr-only' : ''}
              >${this.describe()}</span
            >`
          : nothing
      }`;
  }
}

defineWarElement('chip', WarChip);
