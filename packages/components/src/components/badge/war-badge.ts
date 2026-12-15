import {
  css,
  html,
  nothing,
  unsafeCSS,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { Messages, formatMessage, validateMessage, type Message } from '@warlockcode/warui-core';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { resolveDirection, resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  WAR_APPEARANCES,
  WAR_TONES,
  clamp,
  enumOr,
  type WarAppearance,
  type WarTone,
} from '../../base/variants.js';

import {
  BADGE_DENSITIES,
  BADGE_STATES,
  BADGE_THEMES,
  inheritedDensity,
  resolveBadgeTheme,
  type WarBadgeDensity,
  type WarBadgeState,
  type WarBadgeTheme,
} from './badge-theme.js';
import {
  BADGE_BIDI,
  BADGE_PSEUDO,
  BADGE_WRITING_MODES,
  BadgeText,
  arrowMove,
  formatMeasure,
  formatWhen,
  inheritedDirection,
  labelDirection,
  localizeDigits,
  parseDate,
  pseudoText,
  validLocale,
  type WarBadgeBidi,
  type WarBadgePseudo,
  type WarBadgeWritingMode,
} from './badge-locale.js';

import {
  DEFAULT_RENDER_BUDGET_MS,
  RingLog,
  WAR_BADGE_REFERENCE_STATES,
  isInvalidCount,
  observeSize,
  observeVisibility,
  sharedNumberFormat,
  sharedObserverStats,
  summariseCount,
  systemClock,
  type WarBadgeClock,
  type WarBadgeReferenceState,
  type WarBadgeFeature,
  type WarBadgeFeatureState,
  type WarBadgeHealth,
} from './reliability.js';
import { en as badgeEnglish } from '@warlockcode/warui-core/i18n/messages/badge';
import { registerMessages } from '../../base/messages.js';

registerMessages('badge', 'en', badgeEnglish);

const badgeMessages = new Messages();

/** Visible text in pseudo-locale mode (a test aid; the spoken name is never changed). */
function pseudoLabel(text: string | undefined, mode: WarBadgePseudo) {
  if (!text) return nothing;
  return mode === 'off' ? text : pseudoText(text, mode, false);
}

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

const BADGE_SIZES = ['sm', 'md', 'lg'] as const;
const NUMERIC_TEXT = /^\+?\p{Nd}[\p{Nd}.,\s٫٬]*[+%kKmM]?$/u;
const BADGE_SHAPES = ['circle', 'rounded', 'pill'] as const;
const BADGE_RIBBONS = [
  'top-start',
  'top-end',
  'bottom-start',
  'bottom-end',
] as const;
const BADGE_RIBBON_STYLES = ['ribbon', 'corner'] as const;
const BADGE_OVERLAPS = ['rectangular', 'circular'] as const;
const BADGE_HOSTS = ['interactive', 'static'] as const;
const MAX_OFFSET_PX = 1000;
const MAX_OFFSET_PERCENT = 200;
const MAX_Z_INDEX = 1000;
const MIN_CUSTOM_SIZE = 8;
const MAX_CUSTOM_SIZE = 96;
const MAX_ELEVATION = 2;
const MAX_PULSE_COUNT = 10;
const DEFAULT_PULSE_COUNT = 3;
const MIN_CONTRAST = 4.5;
const BADGE_CLEAR_ON = ['none', 'click', 'focus', 'visible'] as const;
const DEFAULT_MAX = 99;
const MAX_COUNT = 1_000_000_000;
const DEFAULT_TOOLTIP_DELAY = 300;
const MAX_TOOLTIP_DELAY = 5000;
const MAX_TOOLTIP_LENGTH = 500;
const MAX_COLUMN = 40;
const ANNOUNCE_DELAY = 500;
const STORAGE_PREFIX = 'war-badge:';
const MAX_KEY_LENGTH = 200;
const UNSAFE_HREF = /^(?:javascript|data|vbscript):/i;
const MOTIONS = ['auto', 'reduce', 'full'] as const;
const TEXT_ALTERNATIVES = ['sr', 'visible', 'hidden'] as const;
const ANNOUNCE_LEVELS = ['off', 'concise', 'verbose'] as const;
/** Quiet time that groups a burst of changes into one announcement. */
const ANNOUNCE_DELAY_MS = 150;
const MAX_LISTED_CHANGES = 3;

/**
 * Every key the badge responds to (only when it has a `tooltip`, which makes it
 * focusable). Keys use `event.key`, so they work on every keyboard layout.
 * Enter and Space are the standard activation keys; Escape is the standard way
 * to dismiss content. Tab and arrow keys are never taken from the browser.
 */
export const BADGE_KEYMAP = [
  {
    key: 'Enter',
    action: 'toggle-details',
    description: 'Show or hide the details',
  },
  {
    key: ' ',
    action: 'toggle-details',
    description: 'Show or hide the details',
  },
  {
    key: 'Escape',
    action: 'dismiss-details',
    description: 'Dismiss the details',
  },
] as const;

export type WarBadgeMotion = (typeof MOTIONS)[number];
export type WarBadgeTextAlternative = (typeof TEXT_ALTERNATIVES)[number];
export type WarBadgeAnnounceLevel = (typeof ANNOUNCE_LEVELS)[number];

const EVENT_LOG_SIZE = 50;

/** What went wrong last, and where. */
export interface WarBadgeErrorState {
  /** `render`, `formatter`, `update`, `async` or `feature:<name>`. */
  source: string;
  message: string;
  /** How many distinct faults were reported since the last `retry()`. */
  count: number;
}

/** Detail of the `war-error` event. */
export interface WarBadgeErrorDetail {
  source: string;
  error: unknown;
  recoverable: boolean;
}

/** One entry of `eventLog`. */
export interface WarBadgeLogEntry {
  type: string;
  at: number;
}

/** Render timing of the badge. */
export interface WarBadgePerf {
  renders: number;
  lastMs: number;
  maxMs: number;
  averageMs: number;
  budgetMs: number;
  overBudget: number;
  /** Synchronous layout reads (`getBoundingClientRect`) made by the badge. */
  layoutReads: number;
}

/** The complete state snapshot returned by `getState()`. */
export interface WarBadgeSnapshot {
  health: WarBadgeHealth;
  display: string;
  full: string;
  value: number | undefined;
  count: unknown;
  text: string;
  status: WarBadgeStatus | undefined;
  variant: WarBadgeVariant;
  disabled: boolean;
  dismissed: boolean;
  loading: boolean;
  paused: boolean;
  summarised: boolean;
  compact: boolean;
  partsReady: boolean;
  connected: boolean;
  error: WarBadgeErrorState | undefined;
  features: readonly WarBadgeFeature[];
  perf: WarBadgePerf;
}

/** The output of `diagnostics()`. Local only; never sent anywhere. */
export interface WarBadgeDiagnostics {
  perf: WarBadgePerf;
  events: readonly WarBadgeLogEntry[];
  warnings: readonly string[];
  state: WarBadgeSnapshot;
}

interface ChangeSnapshot {
  text: string;
  status: string;
  variant: string;
  placement: string;
}

const NUMERIC = /^-?\p{Nd}+$/u;

const FORMATS = ['cap', 'compact', 'locale'] as const;
const DEFAULT_MAX_CHARS = 12;
const MAX_CHARS_LIMIT = 64;
const POP_MS = 250;
const ELLIPSIS = '…';
const COMPACT_UNITS = ['', 'k', 'M', 'B', 'T'] as const;

/** Built-in icon glyphs for the `icon` attribute; any other text is rendered as given. */
export const WAR_BADGE_ICONS = {
  check: '✓',
  warning: '!',
  error: '✕',
  info: 'i',
  star: '★',
} as const;

export type WarBadgeFormat = (typeof FORMATS)[number];
export type WarBadgeIcon = keyof typeof WAR_BADGE_ICONS;
export type WarBadgeTrend = 'up' | 'down' | 'flat';

/** Minimal observable contract accepted by `value` (no library required). */
export interface WarBadgeSubscribable {
  subscribe(observer: {
    next(value: unknown): void;
    error?(error: unknown): void;
  }): { unsubscribe(): void } | (() => void) | void;
}

/** What `value` may hold: a number, a promise, an async iterable or an observable. */
export type WarBadgeValue = unknown;

/** One entry of a data-driven badge list (`items`). */
export interface WarBadgeItem {
  /** Stable identity; duplicates and missing keys get a derived key. */
  key?: string | number;
  text?: string;
  value?: number;
  /** Accessible name when it differs from the visible text. */
  label?: string;
  variant?: string;
  selected?: boolean;
  disabled?: boolean;
  /** Hidden items are not rendered and do not count in the set size. */
  hidden?: boolean;
}

/** Exposed semantics of one list item (`itemStates`). */
export interface WarBadgeItemState {
  key: string;
  name: string;
  value: number | undefined;
  position: number;
  size: number;
  state: string;
  variant: string;
}

/**
 * Parses a count. Numbers and numeric strings are truncated to integers and
 * negatives clamp to 0. Anything else (null, undefined, NaN, text) is `undefined`.
 */
export function parseCount(value: unknown): number | undefined {
  let n: number;
  if (typeof value === 'number') n = value;
  else if (typeof value === 'string' && /^\s*-?\d+(?:\.\d+)?\s*$/.test(value))
    n = Number(value);
  else return undefined;
  if (Number.isNaN(n)) return undefined;
  if (n === Number.POSITIVE_INFINITY) return Number.MAX_SAFE_INTEGER;
  if (n === Number.NEGATIVE_INFINITY) return 0;
  return clamp(Math.trunc(n), 0, Number.MAX_SAFE_INTEGER);
}

/** Splits text into user-perceived characters (wide glyphs and emoji stay whole). */
type GraphemeSegmenter = {
  segment(input: string): Iterable<{ segment: string }>;
};
let sharedSegmenter: GraphemeSegmenter | undefined;

function graphemes(text: string): string[] {
  const Segmenter = (
    Intl as unknown as {
      Segmenter?: new (
        locale?: string,
        options?: { granularity: 'grapheme' },
      ) => GraphemeSegmenter;
    }
  ).Segmenter;
  if (Segmenter) {
    // One segmenter is shared by every badge: creating it is the costly part.
    sharedSegmenter ??= new Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(sharedSegmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

/** Shortens text to `maxChars` characters, ending in an ellipsis. */
export function truncate(text: string, maxChars: number): string {
  const limit = clamp(
    Math.trunc(maxChars),
    1,
    MAX_CHARS_LIMIT,
    DEFAULT_MAX_CHARS,
  );
  const parts = graphemes(text);
  if (parts.length <= limit) return text;
  return parts.slice(0, limit - 1).join('') + ELLIPSIS;
}

/** Formats a count as `99+` (`cap`), `1.2k` (`compact`, truncates) or by locale. */
export function formatCount(
  n: number,
  options: { max?: number; format?: string; locale?: string } = {},
): string {
  const format = enumOr(options.format, FORMATS, 'cap');
  if (format === 'compact') {
    if (n < 1000) return String(n);
    const tier = Math.min(
      Math.floor(Math.log10(n) / 3),
      COMPACT_UNITS.length - 1,
    );
    const scaled = Math.floor((n / 1000 ** tier) * 10) / 10;
    return `${scaled}${COMPACT_UNITS[tier]}`;
  }
  if (format === 'locale') {
    try {
      if (options.locale) Intl.getCanonicalLocales(options.locale);
      return sharedNumberFormat(options.locale).format(n);
    } catch {
      return String(n);
    }
  }
  const max = Math.trunc(
    clamp(options.max, 1, Number.MAX_SAFE_INTEGER, DEFAULT_MAX),
  );
  return n > max ? `${max}+` : String(n);
}

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { then?: unknown }).then === 'function'
  );
}

function isAsyncIterable(value: unknown): value is AsyncIterable<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { [Symbol.asyncIterator]?: unknown })[
      Symbol.asyncIterator
    ] === 'function'
  );
}

function isSubscribable(value: unknown): value is WarBadgeSubscribable {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { subscribe?: unknown }).subscribe === 'function'
  );
}

function isAsyncSource(value: unknown): boolean {
  return isThenable(value) || isAsyncIterable(value) || isSubscribable(value);
}

interface ContentInfo {
  display: string;
  full: string;
  count: number | undefined;
  /** Spoken form (full unit and currency names, native digits) when it differs from `full`. */
  spoken?: string;
}

/** Status vocabulary: the tone and the non-colour glyph of each status. */
const STATUSES = {
  online: { tone: 'success', glyph: '●' },
  busy: { tone: 'danger', glyph: '⊘' },
  away: { tone: 'warning', glyph: '◐' },
  error: { tone: 'danger', glyph: '✕' },
  offline: { tone: 'neutral', glyph: '○' },
} as const satisfies Record<string, { tone: WarTone; glyph: string }>;
const STATUS_NAMES = Object.keys(STATUSES) as WarBadgeStatus[];

export type WarBadgeVariant = WarTone;
export type WarBadgeSize = (typeof BADGE_SIZES)[number];
export type WarBadgeShape = (typeof BADGE_SHAPES)[number];
export type WarBadgeStatus = keyof typeof STATUSES;
export type WarBadgeRibbon = (typeof BADGE_RIBBONS)[number];
export type WarBadgeRibbonStyle = (typeof BADGE_RIBBON_STYLES)[number];
/** Corner of the host (or of the viewport for `fixed`) the badge is anchored to. */
export type WarBadgePlacement = WarBadgeRibbon;
export type WarBadgeOverlap = (typeof BADGE_OVERLAPS)[number];
export type WarBadgeHost = (typeof BADGE_HOSTS)[number];
/** When a counter badge marks itself as read. */
export type WarBadgeClearOn = (typeof BADGE_CLEAR_ON)[number];
/** What changed a counter value; host-driven `value` changes emit no event. */
export type WarBadgeChangeReason =
  | 'increment'
  | 'decrement'
  | 'reset'
  | 'clear'
  | 'aggregate'
  | 'restore'
  | 'display';
export interface WarBadgeChangeDetail {
  value: number;
  previous: number;
  reason: WarBadgeChangeReason;
  /** Set with reason `display`: the parsed count, or `undefined` for text or nothing. */
  count?: number | undefined;
  /** Set with reason `display`: what is rendered. */
  display?: string;
  /** Set with reason `display`: the untruncated, uncapped value. */
  full?: string;
}
export interface WarBadgeClickDetail {
  /** `link` for a badge with `href`, otherwise `button`. */
  type: 'link' | 'button';
}
export interface WarBadgeDismissDetail {
  value: number | null;
}
/** Plain, privacy-safe payload of `war-interaction`: no element, text or timestamp. */
export interface WarBadgeInteractionDetail {
  action: 'click' | 'dismiss' | 'restore' | 'clear' | 'tooltip';
  value: number | null;
}

/** Returns the URL when it is safe to navigate to, otherwise `undefined`. */
export function safeHref(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  // Browsers ignore tabs, newlines and control characters inside a scheme.
  const compact = text.replace(/[\u0000-\u0020]/g, '');
  if (!text || UNSAFE_HREF.test(compact)) return undefined;
  return text;
}

function storageKey(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const key = value.trim();
  return key && key.length <= MAX_KEY_LENGTH ? STORAGE_PREFIX + key : undefined;
}

function storage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined; // Private mode or blocked storage: persistence is optional.
  }
}

/** Reads the persisted "seen" total; unknown schemas are discarded. */
export function readSeen(key: unknown): number {
  const name = storageKey(key);
  if (!name) return 0;
  try {
    const raw = storage()?.getItem(name);
    if (raw == null) return 0;
    const data: unknown = JSON.parse(raw);
    const seen = (data as { v?: unknown; seen?: unknown } | null)?.seen;
    if (
      (data as { v?: unknown } | null)?.v === 1 &&
      typeof seen === 'number' &&
      Number.isFinite(seen) &&
      seen >= 0
    )
      return Math.min(Math.floor(seen), MAX_COUNT);
    storage()?.removeItem(name);
  } catch {
    // Corrupt or inaccessible storage is treated as "nothing seen".
  }
  return 0;
}

function writeSeen(key: unknown, seen: number | undefined): void {
  const name = storageKey(key);
  if (!name) return;
  try {
    if (seen === undefined) storage()?.removeItem(name);
    else storage()?.setItem(name, JSON.stringify({ v: 1, seen }));
  } catch {
    // Quota or private mode: the badge keeps working without persistence.
  }
}

/**
 * Validates an anchor offset: a finite number (pixels) or a number with a `px`
 * or `%` unit. Pixels are limited to ±1000 and percentages to ±200. Returns the
 * normalised CSS length, or `undefined` for anything else.
 */
export function parseOffset(value: unknown): string | undefined {
  const text = typeof value === 'number' ? String(value) : value;
  if (typeof text !== 'string') return undefined;
  const match = /^\s*(-?\d+(?:\.\d+)?)(px|%)?\s*$/.exec(text);
  if (!match) return undefined;
  const unit = match[2] ?? 'px';
  const limit = unit === '%' ? MAX_OFFSET_PERCENT : MAX_OFFSET_PX;
  return `${clamp(Number(match[1]), -limit, limit)}${unit}`;
}

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/**
 * Auto-flip rule: a badge overhangs its anchor corner by half its size. When
 * that overhang would leave the viewport on an axis, the badge moves inside the
 * host on that axis. Returns which axes flip.
 */
export function flipAxes(
  anchor: Box,
  size: { width: number; height: number },
  viewport: { width: number; height: number },
  placement: WarBadgePlacement,
  rtl: boolean,
): { x: boolean; y: boolean } {
  const physicalRight = placement.endsWith('end') !== rtl;
  const x = physicalRight
    ? anchor.right + size.width / 2 > viewport.width
    : anchor.left - size.width / 2 < 0;
  const y = placement.startsWith('top')
    ? anchor.top - size.height / 2 < 0
    : anchor.bottom + size.height / 2 > viewport.height;
  return { x, y };
}

const UNSAFE_CSS = /[;{}<>\\]|url\(|var\(|expression|@import|\/\*/i;

/** True when the runtime `CSS.supports` can tell valid colours from invalid ones. */
function reliableSupports(): boolean {
  try {
    return (
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('color', 'currentcolor') &&
      !CSS.supports('color', 'not-a-colour')
    );
  } catch {
    return false;
  }
}

/**
 * True for a single CSS colour (hex, functional notation or, when the browser
 * can verify it, a named colour). Anything that could carry other CSS is rejected.
 */
export function isValidColor(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const text = value.trim();
  if (!text || text.length > 100 || UNSAFE_CSS.test(text)) return false;
  if (/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(text)) return true;
  const supported = reliableSupports();
  if (
    /^(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color)\([\d\s.,%/a-z+-]+\)$/i.test(
      text,
    )
  )
    return supported ? CSS.supports('color', text) : true;
  return /^[a-z]+$/i.test(text) && supported && CSS.supports('color', text);
}

/** True for a linear, radial or conic gradient made only of safe colour stops. */
export function isValidGradient(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const text = value.trim();
  if (!text || text.length > 300 || UNSAFE_CSS.test(text)) return false;
  if (!/^(?:repeating-)?(?:linear|radial|conic)-gradient\(.+\)$/is.test(text))
    return false;
  let depth = 0;
  for (const char of text) {
    if (char === '(') depth += 1;
    if (char === ')') depth -= 1;
    if (depth < 0) return false;
  }
  if (depth !== 0) return false;
  return reliableSupports() ? CSS.supports('background-image', text) : true;
}

/** Parses `#rgb`, `#rrggbb` (alpha ignored) and `rgb()`/`rgba()` into 0-255 channels. */
export function parseRgb(value: string): [number, number, number] | undefined {
  const text = value.trim();
  const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(text)?.[1];
  if (hex) {
    const full = hex.length <= 4 ? [...hex].map((c) => c + c).join('') : hex;
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [
      number,
      number,
      number,
    ];
  }
  const fn = /^rgba?\(([^)]+)\)$/i.exec(text)?.[1];
  if (!fn) return undefined;
  const parts = fn
    .split(/[\s,/]+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((part) =>
      part.endsWith('%') ? (parseFloat(part) / 100) * 255 : parseFloat(part),
    );
  return parts.length === 3 && parts.every((n) => Number.isFinite(n))
    ? (parts.map((n) => clamp(n, 0, 255)) as [number, number, number])
    : undefined;
}

function luminance([r, g, b]: [number, number, number]): number {
  const [lr, lg, lb] = [r, g, b].map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

/** WCAG contrast ratio of two parseable colours, or undefined when either cannot be parsed. */
export function contrastRatio(a: string, b: string): number | undefined {
  const first = parseRgb(a);
  const second = parseRgb(b);
  if (!first || !second) return undefined;
  const [high, low] = [luminance(first), luminance(second)].sort(
    (x, y) => y - x,
  ) as [number, number];
  return (high + 0.05) / (low + 0.05);
}

function colorStops(value: string): string[] {
  return value.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi) ?? [];
}

function parseCustomSize(value: unknown): number | undefined {
  const text = typeof value === 'number' ? String(value) : value;
  if (typeof text !== 'string') return undefined;
  const match = /^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/.exec(text);
  if (!match) return undefined;
  return clamp(Number(match[1]), MIN_CUSTOM_SIZE, MAX_CUSTOM_SIZE);
}

function toneRules(): string {
  const color = (name: string): string => `var(--war-color-${name})`;
  const rules: string[] = [];
  for (const tone of WAR_TONES) {
    const values: Record<WarAppearance, [string, string, string]> = {
      filled: [color(tone), color(`on-${tone}`), color(tone)],
      outlined: [color('surface'), color(tone), color(tone)],
      soft: [
        color(`${tone}-container`),
        color(`on-${tone}-container`),
        color(`${tone}-container`),
      ],
    };
    for (const kind of WAR_APPEARANCES) {
      const [fill, text, stroke] = values[kind];
      rules.push(
        `[part='base'][data-variant='${tone}'][data-appearance='${kind}'] { --war-badge-fill: ${fill}; --war-badge-text: ${text}; --war-badge-stroke: ${stroke}; }`,
      );
    }
  }
  return rules.join('\n');
}

/**
 * Forced-colours rules with system colours only: borders, focus and the
 * tooltip stay visible, and the status glyph (not colour) tells states apart.
 */
function forcedRules(prefix: string): string {
  return `
    ${prefix}[part='base'] {
      border-color: currentColor;
      background: Canvas;
      color: CanvasText;
      forced-color-adjust: none;
    }
    ${prefix}[part='base'][data-appearance='outlined'] {
      border-style: dashed;
    }
    ${prefix}[part='base'][data-ring] {
      outline: calc(var(--war-border-width) * 2) solid Canvas;
    }
    ${prefix}[part='base']:focus-visible {
      outline: calc(var(--war-border-width) * 2) solid Highlight;
      outline-offset: 2px;
    }
    ${prefix}[part='tooltip-content'] {
      border-color: CanvasText;
      background: Canvas;
      color: CanvasText;
      box-shadow: none;
    }
  `;
}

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
export class WarBadge extends WarElement {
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

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      [part='items'] {
        display: inline-flex;
        flex-wrap: wrap;
        gap: var(--war-space-1, 0.25rem);
      }
      [part='item'] {
        padding-inline: var(--war-space-2, 0.5rem);
        border-radius: var(--war-radius-full, 999px);
        background: var(--war-color-surface-subtle, transparent);
        border: 1px solid currentcolor;
      }
      [part='item'][data-selected] {
        font-weight: 600;
      }
      [part='item'][data-disabled] {
        opacity: 0.5;
      }
      :host {
        display: inline-flex;
        max-inline-size: min(100%, var(--war-badge-max-inline-size, 20rem));
        vertical-align: middle;
        --war-badge-box: calc(
          var(--war-indicator-size-md) + var(--war-space-xs)
        );
        --war-badge-font: var(--war-font-size-sm);
        --war-badge-stack: 0px;
        --war-badge-edge-x: calc(
          var(--war-badge-box) / -2 + var(--war-badge-overlap, 0%)
        );
        --war-badge-edge-y: var(--war-badge-edge-x);
      }
      :host([overlap='circular']) {
        --war-badge-edge-x: calc(
          var(--war-badge-box) / -2 + var(--war-badge-overlap, 14.64%)
        );
        --war-badge-edge-y: var(--war-badge-edge-x);
      }
      :host([data-contained]) {
        --war-badge-edge-x: 0px;
        --war-badge-edge-y: 0px;
      }
      :host([data-flip-x]) {
        --war-badge-edge-x: 0px;
      }
      :host([data-flip-y]) {
        --war-badge-edge-y: 0px;
      }
      :host([secondary]) {
        --war-badge-stack: calc(var(--war-badge-box) + var(--war-space-xs));
      }
      :host([hidden]) {
        display: none;
      }
      :host([size='sm']) {
        --war-badge-box: var(--war-indicator-size-md);
        --war-badge-font: var(--war-font-size-xs);
      }
      :host([size='lg']) {
        --war-badge-box: var(--war-indicator-size-lg);
        --war-badge-font: var(--war-font-size-md);
      }
      [part='base'] {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(
          --war-badge-gap,
          var(--war-badge-density-gap, var(--war-space-xs))
        );
        min-block-size: var(--war-badge-box);
        max-inline-size: 100%;
        padding-inline: var(
          --war-badge-padding-inline,
          var(--war-badge-density-padding, var(--war-space-sm))
        );
        padding-block: 0;
        border: var(--war-badge-border-width, var(--war-border-width)) solid
          var(--war-badge-border, var(--war-badge-stroke));
        border-radius: var(--war-badge-radius, var(--war-radius-md));
        background: var(
          --war-badge-background,
          var(--war-badge-custom-fill, var(--war-badge-fill))
        );
        color: var(--war-badge-foreground, var(--war-badge-text));
        font-family: var(--war-badge-font-family, var(--war-font-family));
        font-size: var(--war-badge-font-size, var(--war-badge-font));
        font-weight: var(
          --war-badge-font-weight,
          var(--war-font-weight-semibold)
        );
        font-variant-numeric: var(--war-badge-numeric, tabular-nums);
        line-height: 1;
        white-space: nowrap;
        box-shadow:
          var(--war-badge-ring-shadow, 0 0 0 0 transparent),
          var(
            --war-badge-shadow,
            var(--war-badge-elevation-shadow, 0 0 0 0 transparent)
          ),
          var(--war-badge-state-shadow, 0 0 0 0 transparent);
      }
      [part='base'][data-shape='circle'],
      [part='base'][data-shape='pill'] {
        min-inline-size: var(--war-badge-box);
      }
      [part='base'][data-shape='circle'] {
        padding-inline: 0;
        border-radius: var(--war-badge-radius, var(--war-radius-full));
      }
      [part='base'][data-shape='pill'] {
        border-radius: var(--war-badge-radius, var(--war-radius-full));
      }
      :host([data-density='compact']) {
        --war-badge-density-padding: var(--war-space-xs);
        --war-badge-density-gap: var(--war-space-2xs);
      }
      :host([data-density='comfortable']) {
        --war-badge-density-padding: var(--war-space-sm);
        --war-badge-density-gap: var(--war-space-xs);
      }
      :host([data-density='spacious']) {
        --war-badge-density-padding: var(--war-space-md);
        --war-badge-density-gap: var(--war-space-sm);
      }
      [part='count'] {
        display: inline;
      }
      [part='suffix'],
      [part='delta'] {
        unicode-bidi: isolate;
      }
      [part='delta'] {
        font-size: 0.85em;
      }
      :host([data-hidden]) {
        visibility: hidden;
      }
      [part='base'][data-dot] [part='label'],
      [part='base'][data-dot] [part='icon'],
      [part='base'][data-dot] [part='suffix'],
      [part='base'][data-dot] [part='delta'] {
        display: none;
      }
      :host([data-pop]) [part='base'] {
        animation: war-badge-pop var(--war-duration-slow, 250ms) ease-out;
      }
      @keyframes war-badge-pop {
        0% {
          transform: scale(1);
        }
        40% {
          transform: scale(1.25);
        }
        100% {
          transform: scale(1);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host([data-pop]) [part='base'] {
          animation: none;
        }
      }
      [part='dot'] {
        display: inline-block;
        flex: none;
        inline-size: var(--war-indicator-size-xs);
        block-size: var(--war-indicator-size-xs);
        border-radius: var(--war-radius-full);
        background: currentcolor;
      }
      [part='dot'][hidden],
      [part='empty'][hidden],
      [part='tooltip'][hidden] {
        display: none;
      }
      [part='tooltip'] {
        position: absolute;
        inset-block-start: calc(100% + var(--war-space-xs));
        inset-inline-start: 0;
        z-index: var(--war-z-dropdown);
        inline-size: max-content;
        max-inline-size: 16rem;
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-sm);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        box-shadow: var(--war-elevation-md);
        font-size: var(--war-font-size-sm);
        font-weight: var(--war-font-weight-normal);
        white-space: normal;
        overflow-wrap: anywhere;
        visibility: hidden;
      }
      :host(:hover:not([data-tooltip-dismissed])) [part='tooltip'],
      :host(:focus-within:not([data-tooltip-dismissed])) [part='tooltip'] {
        visibility: visible;
      }
      [part='base'][data-selected] {
        --war-badge-ring-shadow: 0 0 0 var(--war-focus-width)
          var(--war-color-focus-ring);
      }
      [part='base'][data-disabled][data-variant][data-appearance] {
        --war-badge-fill: var(--war-color-disabled);
        --war-badge-text: var(--war-color-on-disabled);
        --war-badge-stroke: var(--war-color-border-subtle);
      }
      [part='base'][data-loading] {
        cursor: progress;
      }
      :host([data-war-theme='high-contrast']) {
        --war-badge-border-width: calc(var(--war-border-width) * 2);
        --war-focus-ring-width: calc(var(--war-focus-width) * 2);
      }
      :host([data-war-theme='high-contrast']) [part='base'] {
        border-color: var(--war-badge-border, var(--war-color-border));
      }
      :host([data-war-theme='high-contrast'])
        [part='base'][data-variant='danger']:not([data-custom]),
      :host([data-war-theme='high-contrast'])
        [part='base'][data-variant='warning']:not([data-custom]) {
        background-image: repeating-linear-gradient(
          135deg,
          transparent 0 0.25rem,
          color-mix(in srgb, var(--war-badge-text) 35%, transparent) 0.25rem
            0.375rem
        );
      }
      [part='base'][data-custom-size] {
        --war-badge-box: var(--war-badge-custom-size);
        --war-badge-font: max(
          0.625rem,
          calc(var(--war-badge-custom-size) * 0.55)
        );
      }
      [part='status'],
      [part='icon'] {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
      }
      [part='icon'][hidden] {
        display: none;
      }
      [part='label'] {
        min-inline-size: 0;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      [part='description'][hidden] {
        display: none;
      }
      .sr-only,
      [part='announcer'] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [part='description'][data-visible] {
        margin-inline-start: var(--war-space-xs);
        font-weight: var(--war-font-weight-normal, normal);
      }
      [part='base'][tabindex] {
        cursor: default;
      }
      :host([touch-targets]) [part='base'][tabindex] {
        min-block-size: var(--war-badge-touch-size, 2.75rem);
        min-inline-size: var(--war-badge-touch-size, 2.75rem);
      }
      [part='tooltip'] {
        position: absolute;
        inset-block-start: 100%;
        inset-inline-start: 0;
        z-index: var(--war-badge-z-index, var(--war-z-base));
        padding-block-start: var(--war-space-xs);
        inline-size: max-content;
        max-inline-size: min(20rem, 90vw);
        font-weight: var(--war-font-weight-normal, normal);
        white-space: normal;
        overflow-wrap: anywhere;
        text-align: start;
      }
      [part='tooltip'][hidden] {
        display: none;
      }
      [part='tooltip-content'] {
        display: block;
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-sm);
        line-height: var(--war-line-height-normal);
        overflow-wrap: anywhere;
        box-shadow: var(--war-elevation-md);
      }
      ${unsafeCSS(toneRules())}
      [part='base'][data-custom='gradient'],
      [part='base'][data-custom='solid'][data-appearance='filled'] {
        --war-badge-custom-fill: var(--war-badge-custom-value);
        --war-badge-text: var(
          --war-badge-custom-foreground,
          var(--war-color-on-primary)
        );
        --war-badge-stroke: transparent;
      }
      [part='base'][data-custom='solid'][data-appearance='soft'] {
        --war-badge-custom-fill: color-mix(
          in srgb,
          var(--war-badge-custom-value) 18%,
          var(--war-color-surface)
        );
        --war-badge-text: var(
          --war-badge-custom-foreground,
          var(--war-color-on-surface)
        );
        --war-badge-stroke: transparent;
      }
      [part='base'][data-custom='solid'][data-appearance='outlined'] {
        --war-badge-text: var(
          --war-badge-custom-foreground,
          var(--war-badge-custom-value)
        );
        --war-badge-stroke: var(--war-badge-custom-value);
      }
      [part='base'][data-ring] {
        --war-badge-ring-shadow: 0 0 0
          var(--war-badge-ring-width, calc(var(--war-border-width) * 2))
          var(
            --war-badge-ring-custom,
            var(--war-badge-ring-color, var(--war-color-surface))
          );
      }
      [part='base'][data-elevation='1'] {
        --war-badge-elevation-shadow: var(--war-elevation-sm);
      }
      [part='base'][data-elevation='2'] {
        --war-badge-elevation-shadow: var(--war-elevation-md);
      }
      [part='base'][data-pulse]::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
        animation: war-badge-pulse
          var(--war-badge-pulse-duration, calc(var(--war-duration-slow) * 4))
          var(--war-easing-enter) var(--war-badge-pulse-count, 3);
      }
      @keyframes war-badge-pulse {
        from {
          box-shadow: 0 0 0 0
            color-mix(in srgb, var(--war-badge-stroke) 70%, transparent);
        }
        to {
          box-shadow: 0 0 0 var(--war-space-sm)
            color-mix(in srgb, var(--war-badge-stroke) 0%, transparent);
        }
      }
      :host([ribbon]) {
        position: absolute;
        z-index: var(--war-z-base);
      }
      :host([ribbon^='top']) {
        inset-block-start: var(--war-badge-ribbon-offset, var(--war-space-md));
      }
      :host([ribbon^='bottom']) {
        inset-block-end: var(--war-badge-ribbon-offset, var(--war-space-md));
      }
      :host([ribbon$='start']) {
        inset-inline-start: calc(var(--war-space-xs) * -1);
      }
      :host([ribbon$='end']) {
        inset-inline-end: calc(var(--war-space-xs) * -1);
      }
      :host([ribbon][ribbon-style='corner']) {
        inset-inline: 0;
        inset-inline-end: auto;
        inset-block: 0;
        inset-block-end: auto;
      }
      :host([ribbon][ribbon-style='corner'][ribbon^='bottom']) {
        inset-block: auto 0;
      }
      :host([ribbon][ribbon-style='corner'][ribbon$='end']) {
        inset-inline: auto 0;
      }
      :host([ribbon]) [part='base'] {
        border-radius: var(--war-radius-sm);
      }
      :host([ribbon$='start']:not([ribbon-style='corner'])) [part='base'] {
        border-start-start-radius: 0;
        border-end-start-radius: 0;
      }
      :host([ribbon$='end']:not([ribbon-style='corner'])) [part='base'] {
        border-start-end-radius: 0;
        border-end-end-radius: 0;
      }
      :host([ribbon='top-start'][ribbon-style='corner']) [part='base'] {
        border-start-start-radius: 0;
        border-start-end-radius: 0;
        border-end-start-radius: 0;
        border-end-end-radius: var(--war-radius-md);
      }
      :host([ribbon='top-end'][ribbon-style='corner']) [part='base'] {
        border-start-start-radius: 0;
        border-start-end-radius: 0;
        border-end-end-radius: 0;
        border-end-start-radius: var(--war-radius-md);
      }
      :host([ribbon='bottom-start'][ribbon-style='corner']) [part='base'] {
        border-start-start-radius: 0;
        border-end-start-radius: 0;
        border-end-end-radius: 0;
        border-start-end-radius: var(--war-radius-md);
      }
      :host([ribbon='bottom-end'][ribbon-style='corner']) [part='base'] {
        border-start-end-radius: 0;
        border-end-end-radius: 0;
        border-end-start-radius: 0;
        border-start-start-radius: var(--war-radius-md);
      }
      :host(
        [placement]:not([ribbon]):not([fixed]):not([standalone]):not([inline])
      ),
      :host([fixed]:not([ribbon]):not([standalone]):not([inline])) {
        position: absolute;
        z-index: var(--war-badge-z-index, var(--war-z-base));
      }
      :host(
        [placement][host='interactive']:not([ribbon]):not([fixed]):not(
            [standalone]
          ):not([inline])
      ) {
        pointer-events: none;
      }
      :host(
        [placement^='top']:not([ribbon]):not([fixed]):not([standalone]):not(
            [inline]
          )
      ) {
        inset-block-start: calc(
          var(--war-badge-edge-y) + var(--war-badge-offset-y, 0px) +
            var(--war-badge-stack)
        );
      }
      :host(
        [placement^='bottom']:not([ribbon]):not([fixed]):not([standalone]):not(
            [inline]
          )
      ) {
        inset-block-end: calc(
          var(--war-badge-edge-y) + var(--war-badge-offset-y, 0px) +
            var(--war-badge-stack)
        );
      }
      :host(
        [placement$='start']:not([ribbon]):not([fixed]):not([standalone]):not(
            [inline]
          )
      ) {
        inset-inline-start: calc(
          var(--war-badge-edge-x) + var(--war-badge-offset-x, 0px)
        );
      }
      :host(
        [placement$='end']:not([ribbon]):not([fixed]):not([standalone]):not(
            [inline]
          )
      ) {
        inset-inline-end: calc(
          var(--war-badge-edge-x) + var(--war-badge-offset-x, 0px)
        );
      }
      :host([fixed]:not([ribbon]):not([standalone]):not([inline])) {
        position: fixed;
        --war-badge-safe-inline: max(
          env(safe-area-inset-left, 0px),
          env(safe-area-inset-right, 0px)
        );
      }
      :host([fixed^='top']:not([ribbon]):not([standalone]):not([inline])) {
        inset-block-start: calc(
          var(--war-space-md) + env(safe-area-inset-top, 0px) +
            var(--war-badge-offset-y, 0px)
        );
      }
      :host([fixed^='bottom']:not([ribbon]):not([standalone]):not([inline])) {
        inset-block-end: calc(
          var(--war-space-md) + env(safe-area-inset-bottom, 0px) +
            var(--war-badge-offset-y, 0px)
        );
      }
      :host([fixed$='start']:not([ribbon]):not([standalone]):not([inline])) {
        inset-inline-start: calc(
          var(--war-space-md) + var(--war-badge-safe-inline) +
            var(--war-badge-offset-x, 0px)
        );
      }
      :host([fixed$='end']:not([ribbon]):not([standalone]):not([inline])) {
        inset-inline-end: calc(
          var(--war-space-md) + var(--war-badge-safe-inline) +
            var(--war-badge-offset-x, 0px)
        );
      }
      :host([standalone]) {
        position: static;
        margin-inline: var(--war-space-xs);
        vertical-align: baseline;
      }
      :host([inline]) {
        position: static;
        flex: 0 1 auto;
        min-inline-size: 0;
        margin-inline-start: var(--war-space-sm);
      }
      :host([dismissed]),
      :host([data-empty]) {
        display: none;
      }
      :host([column]) {
        justify-content: flex-end;
        inline-size: calc(
          var(--war-badge-box) + var(--war-badge-column-size, 1) * 1ch +
            var(--war-space-sm) * 2
        );
      }
      [part='base'][data-interactive] {
        pointer-events: auto;
      }
      [part='control'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: inherit;
        min-inline-size: 0;
        max-inline-size: 100%;
        margin: 0;
        padding: 0;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        text-decoration: none;
        cursor: pointer;
      }
      [part='control']:disabled,
      [part='control'][aria-disabled='true'] {
        cursor: not-allowed;
      }
      [part='base'][data-disabled] {
        opacity: 0.6;
      }
      [part='dismiss'] {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
        margin: 0;
        margin-inline-end: calc(var(--war-space-xs) * -1);
        padding: 0;
        inline-size: 1.25em;
        block-size: 1.25em;
        border: 0;
        border-radius: var(--war-radius-full);
        background: none;
        color: inherit;
        font: inherit;
        line-height: 1;
        cursor: pointer;
      }
      [part='dismiss']:disabled {
        cursor: not-allowed;
      }
      @media (hover: hover) {
        [part='base'][data-clickable]:hover {
          --war-badge-state-shadow: inset 0 0 0 100vmax
            color-mix(in srgb, currentcolor 14%, transparent);
        }
        [part='dismiss']:not(:disabled):hover {
          background: color-mix(in srgb, currentcolor 20%, transparent);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) [part='base'][data-pulse]::after {
          animation: none;
          box-shadow: 0 0 0 var(--war-border-width) var(--war-badge-stroke);
        }
      }
      :host([motion='reduce']) [part='base'][data-pulse]::after {
        animation: none;
        box-shadow: 0 0 0 var(--war-border-width) var(--war-badge-stroke);
      }
      @media print {
        [part='base'] {
          box-shadow: none;
          print-color-adjust: exact;
        }
        [part='base'][data-bordered] {
          box-shadow: var(--war-badge-ring-shadow);
        }
        [part='base'][data-pulse]::after {
          animation: none;
        }
      }
      @media (forced-colors: active) {
        ${unsafeCSS(forcedRules(''))}
      }
      ${unsafeCSS(forcedRules(':host([forced-preview]) '))}
    `,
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
  private readonly catalog = new Messages();
  private readonly i18n = new BadgeText(this, this.catalog, () => ({
    numberingSystem: this.numberingSystem,
    pseudo: this.pseudoLocale,
  }));
  private langOwned = false;
  private seenLocale: { locale: string; direction: 'ltr' | 'rtl' } | undefined;
  /** Property of the `animate` attribute (`Element.animate` is taken by the DOM). */
  declare animateChanges: boolean;
  declare hideWhenEmpty: boolean;
  declare maxChars: number;
  declare suffix: string | undefined;
  declare delta: unknown;
  declare fallback: string;
  declare private asyncStatus: 'idle' | 'loading' | 'ready' | 'error';
  declare private resolved: unknown;
  private asyncSource: unknown;
  private asyncToken = 0;
  private cancelAsync: (() => void) | undefined;
  private lastCount: number | undefined;
  private autoDelta: number | undefined;
  private lastSignature: string | undefined;
  private reportedCount: number | undefined;
  private popTimer: ReturnType<typeof setTimeout> | undefined;
  private ownRole = false;
  declare hideZero: boolean;
  declare clearOn: WarBadgeClearOn;
  declare tooltip: string;
  declare tooltipDelay: number;
  declare aggregate: string | undefined;
  declare column: string | number | undefined;
  declare persistKey: string | undefined;
  declare private announced: string;
  private overflow = false;
  private hasBoundIntegration = false;
  private pendingOverflow: boolean | undefined;
  private seen = 0;
  private tipTimer: ReturnType<typeof setTimeout> | undefined;
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private unbindClear: (() => void) | undefined;
  private unbindAggregate: (() => void) | undefined;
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
  private hovered = false;
  private focused = false;
  private pinned = false;
  private detailsDismissed = false;
  private messageTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly pending = new Map<string, string>();
  private lastDescription: string | undefined;
  private baseline: ChangeSnapshot | undefined;
  private unbindFlip: (() => void) | undefined;
  private readonly hostVars = new Set<string>();
  private readonly baseVars = new Set<string>();
  private internals: ElementInternals | undefined;
  private themeApplied = false;
  /** Pointer and focus state for `states`; the tooltip flags below follow their own delay. */
  private stateHovered = false;
  private stateFocused = false;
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
  private invalidValue = false;
  private pendingFault: { source: string; error: unknown } | undefined;
  private faultCount = 0;
  private lastGoodView: unknown;
  private lastGoodDisplay: string | undefined;
  private lastHealth: WarBadgeHealth | undefined;
  private heldChanges = new Map<PropertyKey, unknown>();
  private readonly log = new RingLog<WarBadgeLogEntry>(EVENT_LOG_SIZE);
  private readonly warnings = new RingLog<string>(EVENT_LOG_SIZE);
  private readonly stats = {
    renders: 0,
    totalMs: 0,
    lastMs: 0,
    maxMs: 0,
    overBudget: 0,
    layoutReads: 0,
  };
  private readonly features = new Map<
    string,
    {
      loader: () => Promise<unknown>;
      state: WarBadgeFeatureState;
      loads: number;
      promise?: Promise<unknown>;
      result?: unknown;
    }
  >();
  private stopSize: (() => void) | undefined;
  private stopVisible: (() => void) | undefined;
  private lastSize: { width: number; height: number } | undefined;

  constructor() {
    super();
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
      this.internals = this.attachInternals();
    } catch {
      this.internals = undefined;
    }
  }

  /** Emits an event; a throwing host listener is reported but never breaks the badge. */
  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    if (WarBadge.testHooks)
      this.log.push({ type: `war-${name}`, at: this.activeClock.now() });
    try {
      return super.emit(name, detail, options);
    } catch (error) {
      const report = (globalThis as { reportError?: (reason: unknown) => void })
        .reportError;
      if (report) report(error);
      else console.error(error);
      return true;
    }
  }

  private warn(message: string): void {
    if (this.diagnosticsOn) this.warnings.push(message);
    devWarn('war-badge', message, WarBadge.development || isDevMode());
  }

  private get diagnosticsOn(): boolean {
    return WarBadge.diagnosticsEnabled || isDevMode();
  }

  private get activeClock(): WarBadgeClock {
    return this.clock ?? systemClock;
  }

  private later(
    callback: () => void,
    delay: number,
  ): ReturnType<typeof setTimeout> {
    return this.activeClock.setTimeout(callback, delay) as ReturnType<
      typeof setTimeout
    >;
  }

  private cancel(handle: ReturnType<typeof setTimeout> | undefined): void {
    if (handle !== undefined) this.activeClock.clearTimeout(handle);
  }

  /** Looks a message up in the badge catalog; the English text is the fallback. */
  private say(
    key: string,
    fallback: string,
    values?: Record<string, string>,
  ): string {
    const locale = resolveLocale(this.language);
    if (locale !== 'en') void badgeMessages.load(locale);
    const text = badgeMessages.format(key, locale, values);
    return text === key ? fallback : text;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('variant'))
      this.variant = enumOr(this.variant, WAR_TONES, 'neutral');
    if (changed.has('appearance'))
      this.appearance = enumOr(this.appearance, WAR_APPEARANCES, 'filled');
    if (changed.has('shape'))
      this.shape = enumOr(this.shape, BADGE_SHAPES, 'pill');
    if (changed.has('size')) {
      const keyword = enumOr(this.size, BADGE_SIZES, undefined);
      if (keyword) this.size = keyword;
      else if (parseCustomSize(this.size) === undefined) this.size = 'md';
    }
    if (changed.has('status') && this.status !== undefined) {
      const status = enumOr(this.status, STATUS_NAMES, undefined);
      if (status === undefined)
        this.warn(`unknown status "${String(this.status)}" ignored.`);
      this.status = status;
    }
    if (changed.has('ribbon') && this.ribbon !== undefined)
      this.ribbon = enumOr(this.ribbon, BADGE_RIBBONS, undefined);
    if (changed.has('ribbonStyle'))
      this.ribbonStyle = enumOr(
        this.ribbonStyle,
        BADGE_RIBBON_STYLES,
        'ribbon',
      );
    for (const name of ['placement', 'fixed'] as const) {
      const value = this[name];
      if (changed.has(name) && value != null) {
        const valid = enumOr(value, BADGE_RIBBONS, undefined);
        if (valid === undefined)
          this.warn(`invalid ${name} "${String(value)}" ignored.`);
        this[name] = valid;
      }
    }
    if (changed.has('theme') && this.theme != null)
      this.theme = enumOr(this.theme, BADGE_THEMES, 'auto');
    if (changed.has('density') && this.density != null)
      this.density = enumOr(this.density, BADGE_DENSITIES, undefined);
    if (changed.has('overlap'))
      this.overlap = enumOr(this.overlap, BADGE_OVERLAPS, 'rectangular');
    if (changed.has('host'))
      this.host = enumOr(this.host, BADGE_HOSTS, 'interactive');
    for (const name of ['offsetX', 'offsetY'] as const) {
      const value = this[name];
      if (
        changed.has(name) &&
        value != null &&
        parseOffset(value) === undefined
      ) {
        this.warn(`invalid ${name} "${String(value)}" ignored.`);
        this[name] = undefined;
      }
    }
    if (changed.has('zIndex') && this.zIndex != null) {
      const z = Number(this.zIndex);
      if (!Number.isFinite(z)) {
        this.warn(`invalid z-index "${String(this.zIndex)}" ignored.`);
        this.zIndex = undefined;
      } else this.zIndex = Math.round(clamp(z, 0, MAX_Z_INDEX));
    }
    if (changed.has('elevation'))
      this.elevation = Math.round(
        clamp(Number(this.elevation), 0, MAX_ELEVATION, 0),
      );
    if (changed.has('pulseCount'))
      this.pulseCount = Math.round(
        clamp(Number(this.pulseCount), 1, MAX_PULSE_COUNT, DEFAULT_PULSE_COUNT),
      );
    if (changed.has('text') || changed.has('icon') || changed.has('label')) {
      this.text = typeof this.text === 'string' ? this.text : '';
      this.icon = typeof this.icon === 'string' ? this.icon : '';
      this.label = typeof this.label === 'string' ? this.label : '';
    }
    if (changed.has('motion'))
      this.motion = enumOr(this.motion, MOTIONS, 'auto');
    this.validateLocale(changed);
    if (changed.has('textAlternative'))
      this.textAlternative = enumOr(
        this.textAlternative,
        TEXT_ALTERNATIVES,
        'sr',
      );
    if (changed.has('announceLevel'))
      this.announceLevel = enumOr(
        this.announceLevel,
        ANNOUNCE_LEVELS,
        'concise',
      );
    if (changed.has('tooltip'))
      this.tooltip =
        typeof this.tooltip === 'string' ? this.tooltip.trim() : '';
    if (changed.has('color') && this.color !== undefined && !this.customFill)
      this.warn(`invalid color "${String(this.color)}" ignored.`);
    this.validateInteraction(changed);
  }

  /** Validates the localisation properties and mirrors `locale` onto `lang`. */
  private validateLocale(changed: PropertyValues<this>): void {
    if (changed.has('pseudoLocale'))
      this.pseudoLocale = enumOr(this.pseudoLocale, BADGE_PSEUDO, 'off');
    if (changed.has('bidi')) this.bidi = enumOr(this.bidi, BADGE_BIDI, 'auto');
    if (changed.has('writingMode'))
      this.writingMode = enumOr(
        this.writingMode,
        BADGE_WRITING_MODES,
        'horizontal-tb',
      );
    for (const name of [
      'numberingSystem',
      'currency',
      'unit',
      'unitSystem',
      'calendar',
      'timeZone',
    ] as const)
      if (changed.has(name) && typeof this[name] !== 'string') this[name] = '';
    if (changed.has('messages'))
      for (const [language, catalog] of Object.entries(this.messages ?? {})) {
        const rejected = this.catalog.register(language, catalog);
        for (const [key, issues] of Object.entries(rejected))
          this.warn(
            `invalid message "${key}" for ${language}: ${issues.join(', ')}.`,
          );
      }
    if (changed.has('messageFormat') && this.messageFormat != null) {
      const issues = validateMessage(this.messageFormat);
      if (issues.length) {
        this.warn(`invalid messageFormat ignored: ${issues.join(', ')}.`);
        this.messageFormat = undefined;
      }
    }
    if (changed.has('locale')) {
      const locale = validLocale(this.locale);
      if (this.locale != null && this.locale !== '' && !locale)
        this.warn(`invalid locale "${String(this.locale)}" ignored.`);
      if (locale) {
        this.setAttribute('lang', locale);
        this.langOwned = true;
      } else if (this.langOwned) {
        this.removeAttribute('lang');
        this.langOwned = false;
      }
      this.i18n.refresh();
    }
  }

  /** Validates the interaction and integration attributes (links, counter, tooltip, column, persistence). */
  private validateInteraction(changed: PropertyValues<this>): void {
    if (
      changed.has('href') &&
      this.href != null &&
      safeHref(this.href) === undefined
    ) {
      this.warn('invalid or unsafe href ignored.');
      this.href = undefined;
    }
    if (changed.has('clearOn'))
      this.clearOn = enumOr(this.clearOn, BADGE_CLEAR_ON, 'none');
    if (changed.has('tooltipDelay'))
      this.tooltipDelay = Math.round(
        clamp(
          Number(this.tooltipDelay),
          0,
          MAX_TOOLTIP_DELAY,
          DEFAULT_TOOLTIP_DELAY,
        ),
      );
    if (changed.has('tooltip') && this.tooltip.length > MAX_TOOLTIP_LENGTH)
      this.tooltip = this.tooltip.slice(0, MAX_TOOLTIP_LENGTH).trim();
    if (changed.has('dismissLabel') && typeof this.dismissLabel !== 'string')
      this.dismissLabel = 'Dismiss';
    if (changed.has('column') && this.column != null) {
      const columns = Number(this.column);
      if (!Number.isFinite(columns) || columns < 1) {
        this.warn(`invalid column "${String(this.column)}" ignored.`);
        this.column = undefined;
      } else this.column = Math.min(Math.round(columns), MAX_COLUMN);
    }
    if (changed.has('text') && typeof this.text !== 'string')
      this.text = typeof this.text === 'number' ? String(this.text) : '';
    if (changed.has('value')) {
      if (isAsyncSource(this.value)) {
        this.asyncSource = this.value;
        this.value = undefined;
        this.bindAsync();
      } else if (this.asyncSource !== undefined) {
        this.asyncSource = undefined;
        this.unbindAsync();
        this.asyncStatus = 'idle';
        this.resolved = undefined;
      }
    }
    if (changed.has('max'))
      this.max = Math.round(clamp(Number(this.max), 1, MAX_COUNT, DEFAULT_MAX));
    if (this.value === null) this.value = undefined;
    if ((changed.has('value') || changed.has('max')) && this.value != null) {
      const raw = Number(this.value);
      if (!Number.isFinite(raw)) {
        this.warn(`invalid value "${String(this.value)}" ignored.`);
        this.value = changed.get('value');
        this.pendingOverflow = undefined;
      } else {
        const rounded = Math.round(raw);
        const over = rounded > this.max;
        this.value = clamp(rounded, 0, this.max);
        this.overflow =
          this.pendingOverflow ??
          (changed.has('value') ? over : this.overflow || over);
        this.pendingOverflow = undefined;
      }
    }
    if (changed.has('persistKey')) {
      this.seen = readSeen(this.persistKey);
      if (this.seen > 0 && this.value != null) {
        const previous = this.value;
        const next = Math.max(0, previous - this.seen);
        if (next !== previous) {
          this.value = next;
          this.overflow = false;
          this.emit<WarBadgeChangeDetail>('change', {
            value: next,
            previous,
            reason: 'restore',
          });
        }
      }
    }
    if (
      (changed.has('value') || changed.has('max') || changed.has('live')) &&
      this.live &&
      this.counterText !== undefined
    )
      this.scheduleAnnounce(!this.hasUpdated);
    this.syncContent();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(this.clearTimers);
    this.disposables.add(() => this.unbindAsync());
    this.disposables.add(() => {
      this.cancel(this.popTimer);
      this.popTimer = undefined;
      this.removeAttribute('data-pop');
    });
    if (this.hasUpdated && this.asyncSource !== undefined) this.bindAsync();
    if (this.hasUpdated) {
      this.syncAnchoring();
      this.syncIntegration();
    }
    this.disposables.add(() => this.unbindObservers());
    this.bindObservers();
    this.bindStateEvents();
  }

  private bindStateEvents(): void {
    const on = (type: string, handler: (event: Event) => void): void => {
      this.addEventListener(type, handler);
      this.disposables.add(() => this.removeEventListener(type, handler));
    };
    const leave = (): void => this.removeAttribute('data-tooltip-dismissed');
    on('pointerenter', () => this.setInteraction({ hovered: true }));
    on('pointerleave', () => {
      leave();
      this.setInteraction({ hovered: false });
    });
    on('focusin', () => this.setInteraction({ focused: true }));
    on('focusout', () => {
      leave();
      this.setInteraction({ focused: false });
    });
    on('keydown', (event) => {
      if ((event as KeyboardEvent).key === 'Escape' && this.slottedTooltip)
        this.setAttribute('data-tooltip-dismissed', '');
    });
  }

  private setInteraction(change: {
    hovered?: boolean;
    focused?: boolean;
  }): void {
    this.stateHovered = change.hovered ?? this.stateHovered;
    this.stateFocused = change.focused ?? this.stateFocused;
    this.syncStates();
  }

  /** True when there is nothing to show: no text, icon or status. */
  private get isEmpty(): boolean {
    return (
      this.dot || (!this.visibleText && this.icon === '' && !this.slottedIcon)
    );
  }

  /** The states that currently apply, in the documented order. */
  get states(): readonly WarBadgeState[] {
    const active: Record<WarBadgeState, boolean> = {
      hovered: this.stateHovered,
      focused: this.stateFocused,
      selected: this.selected,
      disabled: this.disabled,
      loading: this.loading,
      empty: this.isEmpty,
    };
    return BADGE_STATES.filter((name) => active[name]);
  }

  /** Reflects the states as `data-state` (always) and `:state()` (when supported). */
  private syncStates(): void {
    const active = this.states;
    if (active.length) this.setAttribute('data-state', active.join(' '));
    else this.removeAttribute('data-state');
    const set = this.internals?.states;
    if (!set) return;
    for (const name of BADGE_STATES) {
      try {
        if (active.includes(name)) set.add(name);
        else set.delete(name);
      } catch {
        // Older engines only accept dashed identifiers; `data-state` still applies.
      }
    }
  }

  /** The theme the badge currently renders in. */
  get resolvedTheme(): 'light' | 'dark' | 'high-contrast' {
    const view = this.ownerDocument.defaultView;
    return resolveBadgeTheme(
      this,
      this.theme ?? 'auto',
      view?.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
    );
  }

  /** Mirrors `theme` and `density` onto the host so tokens switch in pure CSS. */
  private syncTheme(): void {
    if (this.theme && this.theme !== 'auto') {
      this.setAttribute('data-war-theme', this.theme);
      this.themeApplied = true;
    } else if (this.themeApplied) {
      this.removeAttribute('data-war-theme');
      this.themeApplied = false;
    }
    const density = this.density ?? inheritedDensity(this);
    if (density) this.setAttribute('data-density', density);
    else this.removeAttribute('data-density');
  }

  /** Custom properties of the base part, set through the CSSOM so no inline style attribute is serialised. */
  private syncBaseVars(): void {
    const base = this.renderRoot.querySelector<HTMLElement>('[part=base]');
    if (!base) return;
    const custom = this.customFill;
    const customSize = parseCustomSize(this.size);
    const ringValue = String(this.ringColor ?? '').trim();
    const values: Record<string, string | undefined> = {
      '--war-badge-custom-size':
        !enumOr(this.size, BADGE_SIZES, undefined) && customSize !== undefined
          ? `${customSize}px`
          : undefined,
      '--war-badge-custom-value': custom?.value,
      '--war-badge-custom-foreground': this.customForeground,
      '--war-badge-ring-custom': isValidColor(ringValue)
        ? ringValue
        : undefined,
      '--war-badge-pulse-count': this.pulse
        ? String(this.pulseCount)
        : undefined,
    };
    for (const [name, value] of Object.entries(values)) {
      if (value !== undefined) {
        if (base.style.getPropertyValue(name) !== value)
          base.style.setProperty(name, value);
        this.baseVars.add(name);
      } else if (this.baseVars.delete(name)) base.style.removeProperty(name);
    }
  }

  private readonly clearTimers = (): void => {
    this.cancel(this.tipTimer);
    this.cancel(this.announceTimer);
    this.cancel(this.messageTimer);
    this.tipTimer = undefined;
    this.announceTimer = undefined;
    this.messageTimer = undefined;
  };

  private unbindAsync(): void {
    this.asyncToken += 1;
    const cancel = this.cancelAsync;
    this.cancelAsync = undefined;
    cancel?.();
  }

  /** Subscribes to an async `value`; stale or cancelled sources are ignored. */
  private bindAsync(): void {
    this.unbindAsync();
    const source = this.asyncSource;
    const token = this.asyncToken;
    const live = (): boolean => token === this.asyncToken;
    const succeed = (next: unknown): void => {
      if (!live()) return;
      this.resolved = next;
      this.asyncStatus = 'ready';
    };
    const fail = (error: unknown): void => {
      if (!live()) return;
      this.asyncStatus = 'error';
      this.emit('error', error);
    };
    this.asyncStatus = 'loading';
    this.resolved = undefined;
    if (isThenable(source)) {
      source.then(succeed, fail);
    } else if (isAsyncIterable(source)) {
      const iterator = source[Symbol.asyncIterator]();
      this.cancelAsync = () => {
        void Promise.resolve(iterator.return?.()).catch(() => undefined);
      };
      void (async () => {
        try {
          for (;;) {
            const step = await iterator.next();
            if (!live() || step.done) return;
            succeed(step.value);
          }
        } catch (error) {
          fail(error);
        }
      })();
    } else if (isSubscribable(source)) {
      try {
        const subscription = source.subscribe({ next: succeed, error: fail });
        if (typeof subscription === 'function') this.cancelAsync = subscription;
        else if (subscription && typeof subscription.unsubscribe === 'function')
          this.cancelAsync = () => subscription.unsubscribe();
      } catch (error) {
        fail(error);
      }
    } else this.asyncStatus = 'idle';
  }

  private get isAsync(): boolean {
    return this.asyncSource !== undefined;
  }

  private get language(): string | undefined {
    return (
      validLocale(this.fixedLocale) ||
      validLocale(this.locale) ||
      this.lang ||
      this.ownerDocument.documentElement.lang ||
      undefined
    );
  }

  /** Locale of numbers and dates: the element locale, else the page language. */
  private get numberLocale(): string {
    return validLocale(this.language) ?? this.i18n.locale;
  }

  /** Translated text of a built-in message. */
  private t(key: string, values?: Record<string, string | number>): string {
    return this.i18n.message(key, values);
  }

  /** Digits of the chosen numbering system; plain text when none is set. */
  private digits(text: string): string {
    return this.numberingSystem
      ? localizeDigits(text, this.numberLocale, this.numberingSystem)
      : text;
  }

  /** True when the count is formatted by the locale (currency, unit, options or `format="locale"`). */
  private get measured(): boolean {
    return (
      this.format === 'locale' ||
      this.currency !== '' ||
      this.unit !== '' ||
      Object.keys(this.numberFormat ?? {}).length > 0
    );
  }

  private measure(n: number, long: boolean): string {
    return formatMeasure(n, {
      locale: this.numberLocale,
      numberFormat: this.numberFormat ?? {},
      numberingSystem: this.numberingSystem,
      currency: this.currency,
      unit: this.unit,
      unitSystem: this.unitSystem,
      long,
    });
  }

  /** The count as shown: localised, capped or compact by `format`. */
  private shownCount(n: number): string {
    if (this.maxPoints > 0 && n > this.maxPoints)
      return this.digits(
        summariseCount(n, {
          maxPoints: this.maxPoints,
          sampling: this.sampling,
          locale: this.language,
        }).text,
      );
    if (typeof this.formatter === 'function') {
      try {
        const custom = this.formatter(n);
        if (typeof custom === 'string') return custom;
      } catch (error) {
        this.recordFault('formatter', error);
      }
    }
    if (this.measured) return this.measure(n, false) || String(n);
    return this.digits(
      formatCount(n, {
        max: this.max,
        format: this.format,
        locale: this.language,
      }),
    );
  }

  private get dateValue(): Date | undefined {
    return parseDate(this.date);
  }

  private dateText(long: boolean): string {
    return formatWhen(this.dateValue, {
      locale: this.numberLocale,
      dateFormat: this.dateFormat ?? (long ? { dateStyle: 'full' } : {}),
      calendar: this.calendar,
      timeZone: this.timeZone,
      numberingSystem: this.numberingSystem,
      relative: this.relativeDate,
      now: new Date(),
    });
  }

  /** Writing direction in use: pseudo mirror, `dir`, the locale, an ancestor or the page. */
  override get direction(): 'ltr' | 'rtl' {
    if (this.pseudoLocale === 'mirror' || this.pseudoLocale === 'full')
      return 'rtl';
    const own = this.getAttribute('dir')?.trim().toLowerCase();
    if (own === 'ltr' || own === 'rtl') return own;
    if (own === 'auto')
      return labelDirection(this.directionText) ?? this.i18n.direction;
    const locale = validLocale(this.locale);
    if (locale) return resolveDirection(locale);
    return inheritedDirection(this) ?? this.i18n.direction;
  }

  private get directionText(): string {
    return this.slottedText || this.text.trim() || this.label.trim();
  }

  /** Moves for an arrow key in the current direction: horizontal arrows mirror in right-to-left text. */
  arrowMove(key: string): 'previous' | 'next' | undefined {
    return arrowMove(key, this.direction);
  }

  /** Replaces or adds messages for a language; returns the invalid keys with their problems. */
  setMessages(
    locale: string,
    catalog: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    const rejected = this.catalog.register(locale, catalog);
    this.requestUpdate();
    return rejected;
  }

  /** Formats a message of the catalog (plain, plural or select) in the current language. */
  formatMessage(key: string, values?: Record<string, string | number>): string {
    return this.i18n.message(key, values);
  }

  /** Plural category (`one`, `few`, …) of a count in the current language. */
  pluralCategory(count: number): Intl.LDMLPluralRule {
    try {
      return new Intl.PluralRules(this.i18n.locale, this.pluralRules).select(
        count,
      );
    } catch {
      return new Intl.PluralRules(this.i18n.locale).select(count);
    }
  }

  /** Sorts labels by the locale's rules; empty or missing labels go last. */
  sortLabels(labels: readonly (string | null | undefined)[]): string[] {
    let collator: Intl.Collator;
    try {
      collator = new Intl.Collator(this.numberLocale, this.collator);
    } catch {
      collator = new Intl.Collator(this.numberLocale);
    }
    return labels
      .map((label) => (typeof label === 'string' ? label : ''))
      .sort((a, b) =>
        a && b ? collator.compare(a, b) : Number(!a) - Number(!b),
      );
  }

  /** Name from the `messageFormat` template, rendered for the current count. */
  private get templateLabel(): string {
    if (this.messageFormat == null) return '';
    const n = this.content.count ?? 0;
    try {
      return formatMessage(this.messageFormat, this.i18n.locale, { count: n });
    } catch {
      return '';
    }
  }

  /** The author's `label`, else the rendered `messageFormat`. */
  private get labelText(): string {
    return this.label.trim() || this.templateLabel;
  }

  /** Translated name of a status. */
  private statusText(status: WarBadgeStatus): string {
    return this.t(`badgeStatus${status[0]?.toUpperCase()}${status.slice(1)}`);
  }

  private cornerText(corner: string): string {
    return this.t(
      `badgeCorner${corner
        .split('-')
        .map((part) => `${part[0]?.toUpperCase()}${part.slice(1)}`)
        .join('')}`,
    );
  }

  private get maxCharsValue(): number {
    return clamp(
      Math.trunc(Number(this.maxChars)),
      1,
      MAX_CHARS_LIMIT,
      DEFAULT_MAX_CHARS,
    );
  }

  /** Display and full form of the count, formatted, capped and truncated. */
  /** What the badge shows: invalid and empty data show their own content when it is set. */
  private get content(): ContentInfo {
    const base = this.baseContent;
    const max = this.maxCharsValue;
    if (this.isInvalid && this.invalidContent.trim() !== '') {
      const text = this.invalidContent.trim();
      return { display: truncate(text, max), full: text, count: undefined };
    }
    if (
      base.display === '' &&
      this.emptyText.trim() !== '' &&
      this.hasNoContent
    ) {
      const text = this.emptyText.trim();
      return { display: truncate(text, max), full: text, count: undefined };
    }
    return base;
  }

  /** The exact count, spoken next to a summarised one. */
  private get summarisedExact(): string | undefined {
    const n = this.baseContent.count;
    return this.maxPoints > 0 && n !== undefined && n > this.maxPoints
      ? this.digits(String(n))
      : undefined;
  }

  /** True when no text, icon, status or dot gives the badge content. */
  private get hasNoContent(): boolean {
    return (
      !this.dot &&
      !this.isAsync &&
      !this.slottedText &&
      !this.text.trim() &&
      !this.statusName &&
      this.icon === '' &&
      !this.slottedIcon
    );
  }

  /** True when the data cannot be shown as given (NaN, negative, text). */
  private get isInvalid(): boolean {
    if (this.isAsync) return false;
    if (typeof this.value === 'number' && Number.isNaN(this.value)) return true;
    return this.count != null && isInvalidCount(this.count);
  }

  private get baseContent(): ContentInfo {
    const maxChars = this.maxCharsValue;
    const none: ContentInfo = { display: '', full: '', count: undefined };
    const spokenOf = (n: number): string | undefined => {
      const spoken = this.measured
        ? this.measure(n, true)
        : this.digits(String(n));
      return spoken !== String(n) ? spoken : undefined;
    };
    if (this.isAsync) {
      if (this.asyncStatus === 'loading')
        return { display: ELLIPSIS, full: ELLIPSIS, count: undefined };
      if (this.asyncStatus === 'error') {
        const fallback = String(this.fallback ?? '');
        return {
          display: truncate(fallback, maxChars),
          full: fallback,
          count: undefined,
        };
      }
    }
    if (this.value != null && !this.isAsync) {
      const n = this.value;
      const shown = this.overflow
        ? `${this.measured ? this.shownCount(this.max) : this.digits(String(this.max))}+`
        : this.shownCount(n);
      return {
        display: truncate(shown, maxChars),
        full: String(n),
        count: n,
        spoken: spokenOf(n),
      };
    }
    if (typeof this.text === 'string' && this.text.trim() !== '') return none;
    const n = parseCount(this.isAsync ? this.resolved : this.count);
    if (n === undefined || (n === 0 && !this.showZero)) {
      const when = n === undefined && !this.isAsync ? this.dateText(false) : '';
      return when
        ? {
            display: when,
            full: when,
            count: undefined,
            spoken: this.dateText(true),
          }
        : none;
    }
    return {
      display: truncate(this.shownCount(n), maxChars),
      full: String(n),
      count: n,
      spoken: spokenOf(n),
    };
  }

  private get suffixText(): string {
    const suffix =
      typeof this.suffix === 'string' ? this.suffix.trim().slice(0, 8) : '';
    return suffix !== '' && this.content.display !== '' ? suffix : '';
  }

  private get deltaInfo():
    { trend: WarBadgeTrend; text: string; label: string } | undefined {
    let value: number | undefined;
    if (this.delta === 'auto') value = this.autoDelta;
    else if (
      this.delta !== undefined &&
      this.delta !== null &&
      this.delta !== ''
    ) {
      const n = Number(this.delta);
      value = Number.isFinite(n) ? Math.trunc(n) : undefined;
    }
    if (value === undefined) return undefined;
    const trend: WarBadgeTrend = value > 0 ? 'up' : value < 0 ? 'down' : 'flat';
    const size = truncate(
      this.digits(
        formatCount(Math.min(Math.abs(value), Number.MAX_SAFE_INTEGER), {
          max: this.max,
          locale: this.language,
          format: this.format === 'locale' ? 'locale' : 'compact',
        }),
      ),
      this.maxCharsValue,
    );
    const text =
      trend === 'up' ? `▲ +${size}` : trend === 'down' ? `▼ −${size}` : '▬ 0';
    const label =
      trend === 'flat'
        ? this.t('badgeDeltaNone')
        : this.t(trend === 'up' ? 'badgeDeltaUp' : 'badgeDeltaDown', { size });
    return { trend, text, label };
  }

  /** True when the content features (count, dot, delta, async value) are in use. */
  private get contentActive(): boolean {
    return (
      this.dot ||
      this.isAsync ||
      this.count != null ||
      this.dateValue !== undefined ||
      this.deltaInfo !== undefined
    );
  }

  private get reducedMotion(): boolean {
    return (
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches === true
    );
  }

  /** Mirrors the content state on the host: hidden, busy, role and accessible name. */
  private syncContent(): void {
    const current = this.isAsync
      ? parseCount(this.resolved)
      : parseCount(this.value ?? this.count);
    if (current !== this.lastCount) {
      if (current !== undefined && this.lastCount !== undefined)
        this.autoDelta = current - this.lastCount;
      this.lastCount = current;
    }
    const hidden =
      this.hideWhenEmpty &&
      this.isEmpty &&
      !this.dot &&
      this.deltaInfo === undefined;
    this.toggleAttribute('data-hidden', hidden);
    if (this.isAsync && this.asyncStatus === 'loading')
      this.setAttribute('aria-busy', 'true');
    else if (!this.loading) this.removeAttribute('aria-busy');
    const active = this.contentActive;
    if (active && !this.hasAttribute('role')) {
      this.setAttribute('role', 'status');
      this.ownRole = true;
    } else if (!active && this.ownRole) {
      this.removeAttribute('role');
      this.ownRole = false;
    }
    const info = this.content;
    const delta = this.deltaInfo;
    const name = [
      this.dot && info.display === ''
        ? this.labelText || this.t('badgeNew')
        : this.labelText,
      info.display === ''
        ? ''
        : `${info.spoken ?? info.full}${this.suffixText}`,
      delta?.label ?? '',
    ]
      .filter((part) => part)
      .join(' ');
    if (active && name && !hidden) this.setAttribute('aria-label', name);
    else if (this.contentLabelSet) this.removeAttribute('aria-label');
    this.contentLabelSet = active && name !== '' && !hidden;
  }

  private contentLabelSet = false;

  /** Reports a changed displayed count and plays the pop animation. */
  private reportContentChange(): void {
    if (this.value != null) {
      this.lastSignature = undefined;
      return;
    }
    const info = this.content;
    const signature = `${info.display}|${this.deltaInfo?.text ?? ''}`;
    if (this.lastSignature !== undefined && signature !== this.lastSignature) {
      this.emit<WarBadgeChangeDetail>('change', {
        value: info.count ?? 0,
        previous: this.reportedCount ?? 0,
        reason: 'display',
        count: info.count,
        display: info.display,
        full: info.full,
      });
      this.pop();
    }
    this.lastSignature = signature;
    this.reportedCount = info.count;
  }

  /** Plays the pop once; changes that arrive while it runs are coalesced into it. */
  private pop(): void {
    if (!this.animateChanges || this.reducedMotion) return;
    if (this.popTimer !== undefined) return;
    this.setAttribute('data-pop', '');
    this.popTimer = this.later(() => {
      this.popTimer = undefined;
      this.removeAttribute('data-pop');
    }, POP_MS);
  }

  /** Text of the counter, or undefined when the badge has no `value` or `count`. */
  private get counterText(): string | undefined {
    const display = this.content.display;
    return display === '' ? undefined : display;
  }

  private scheduleAnnounce(immediate: boolean): void {
    this.cancel(this.announceTimer);
    this.announceTimer = undefined;
    const settle = (): void => {
      this.announceTimer = undefined;
      this.announced = [this.counterText ?? '', this.labelText]
        .join(' ')
        .trim();
    };
    if (immediate) settle();
    else this.announceTimer = this.later(settle, ANNOUNCE_DELAY);
  }

  private get isLink(): boolean {
    return this.href != null && safeHref(this.href) !== undefined;
  }

  private get isControl(): boolean {
    return this.isLink || this.clickable;
  }

  /** Reports a user interaction to the host; the payload is plain data. */
  private interact(action: WarBadgeInteractionDetail['action']): void {
    this.emit<WarBadgeInteractionDetail>('interaction', {
      action,
      value: this.value ?? null,
    });
  }

  /**
   * Sets the count through the API: clamps to `0..max`, reports `overflow` and
   * emits `war-change`. Returns false when nothing changed.
   */
  private setValue(raw: number, reason: WarBadgeChangeReason): boolean {
    if (!Number.isFinite(raw)) return false;
    const rounded = Math.round(raw);
    const next = clamp(rounded, 0, this.max);
    const over = rounded > this.max;
    const previous = this.value ?? 0;
    if (next === this.value && over === this.overflow) return false;
    this.pendingOverflow = over;
    this.overflow = over;
    this.value = next;
    this.emit<WarBadgeChangeDetail>('change', {
      value: next,
      previous,
      reason,
    });
    return true;
  }

  /** Raises the count by `by` (default 1), bounded by `max`. Invalid amounts are ignored. */
  increment(by = 1): number {
    if (typeof by === 'number' && Number.isFinite(by))
      this.setValue((this.value ?? 0) + by, 'increment');
    return this.value ?? 0;
  }

  /** Lowers the count by `by` (default 1), never below 0. Invalid amounts are ignored. */
  decrement(by = 1): number {
    if (typeof by === 'number' && Number.isFinite(by))
      this.setValue((this.value ?? 0) - by, 'decrement');
    return this.value ?? 0;
  }

  /** Sets the count back to 0. */
  reset(): number {
    this.setValue(0, 'reset');
    return this.value ?? 0;
  }

  /** Marks the count as read: sets it to 0 and, with `persist-key`, remembers it. */
  clear(): boolean {
    if (this.value == null || this.value === 0) return false;
    const previous = this.value;
    const changed = this.setValue(0, 'clear');
    if (changed) {
      this.seen = Math.min(this.seen + previous, MAX_COUNT);
      if (this.persistKey) writeSeen(this.persistKey, this.seen);
      this.interact('clear');
    }
    return changed;
  }

  /** Forgets the persisted "seen" total. */
  resetSeen(): void {
    this.seen = 0;
    writeSeen(this.persistKey, undefined);
  }

  /** Hides the badge after a cancelable `war-dismiss`. Repeated calls do nothing. */
  dismiss(): boolean {
    if (this.dismissed || this.disabled) return false;
    if (
      !this.emit<WarBadgeDismissDetail>(
        'dismiss',
        { value: this.value ?? null },
        { cancelable: true },
      )
    )
      return false;
    this.dismissed = true;
    this.hideTip();
    this.interact('dismiss');
    return true;
  }

  /** Undoes a dismissal. */
  restore(): boolean {
    if (!this.dismissed) return false;
    this.dismissed = false;
    this.interact('restore');
    return true;
  }

  /** Closes the tooltip and forgets every reason it was open. */
  private hideTip(): void {
    clearTimeout(this.tipTimer);
    this.tipTimer = undefined;
    this.hovered = this.focused = this.pinned = this.detailsDismissed = false;
    this.tooltipOpen = false;
  }

  private readonly handleControlClick = (event: MouseEvent): void => {
    if (this.disabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    const type = this.isLink ? 'link' : 'button';
    if (
      !this.emit<WarBadgeClickDetail>('click', { type }, { cancelable: true })
    ) {
      event.preventDefault();
      return;
    }
    this.interact('click');
  };

  private readonly handleDismissClick = (event: MouseEvent): void => {
    // Closing the badge must not also activate its host.
    event.stopPropagation();
    this.dismiss();
  };

  /** Binds `clear-on` and `aggregate` to the current host and attributes. */
  private syncIntegration(): void {
    this.bindClear();
    this.bindAggregate();
  }

  private bindClear(): void {
    this.unbindClear?.();
    this.unbindClear = undefined;
    const mode = this.clearOn;
    if (mode === 'none') return;
    const target: HTMLElement = this.parentElement ?? this;
    let dispose: () => void;
    if (mode === 'visible') {
      const Observer = this.ownerDocument.defaultView?.IntersectionObserver;
      if (!Observer) return;
      const observer = new Observer((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) this.clear();
      });
      observer.observe(this);
      dispose = () => observer.disconnect();
    } else {
      const type = mode === 'click' ? 'click' : 'focusin';
      const listener = (event: Event): void => {
        if (!event.defaultPrevented) this.clear();
      };
      target.addEventListener(type, listener);
      dispose = () => target.removeEventListener(type, listener);
    }
    const cleanup = (): void => {
      dispose();
      this.unbindClear = undefined;
      this.disposables.delete(cleanup);
    };
    this.unbindClear = cleanup;
    this.disposables.add(cleanup);
  }

  private aggregateContainer(): Element | undefined {
    const selector = String(this.aggregate ?? '').trim();
    if (!selector) return undefined;
    try {
      const root = this.getRootNode() as Document | ShadowRoot;
      return root.querySelector(selector) ?? undefined;
    } catch {
      this.warn(`invalid aggregate selector "${selector}" ignored.`);
      return undefined;
    }
  }

  private sumChildren(container: Element): number {
    let sum = 0;
    for (const child of container.querySelectorAll<WarBadge>(this.localName)) {
      if (child === this || child.hasAttribute('aggregate')) continue;
      const amount = Number(child.getAttribute('value'));
      if (Number.isFinite(amount) && amount > 0) sum += Math.round(amount);
      if (sum >= MAX_COUNT) return MAX_COUNT;
    }
    return sum;
  }

  private bindAggregate(): void {
    this.unbindAggregate?.();
    this.unbindAggregate = undefined;
    if (!this.aggregate) return;
    const update = (): void => {
      const container = this.aggregateContainer();
      this.setValue(container ? this.sumChildren(container) : 0, 'aggregate');
    };
    update();
    const container = this.aggregateContainer();
    const View = this.ownerDocument.defaultView?.MutationObserver;
    if (!container || !View) return;
    const observer = new View(update);
    observer.observe(container, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['value', 'aggregate'],
    });
    const cleanup = (): void => {
      observer.disconnect();
      this.unbindAggregate = undefined;
      this.disposables.delete(cleanup);
    };
    this.unbindAggregate = cleanup;
    this.disposables.add(cleanup);
  }

  /** True when the badge is anchored to a corner of its host. */
  private get placed(): boolean {
    return (
      this.placement != null &&
      !this.ribbon &&
      !this.fixed &&
      !this.standalone &&
      !this.inline
    );
  }

  private setHostVar(name: string, value: string | undefined): void {
    if (value !== undefined) {
      this.style.setProperty(name, value);
      this.hostVars.add(name);
    } else if (this.hostVars.delete(name)) this.style.removeProperty(name);
  }

  /** True when an ancestor up to the containing block would clip the overhang. */
  private clippedByAncestor(): boolean {
    const view = this.ownerDocument.defaultView;
    if (!view) return false;
    for (let node = this.parentElement; node; node = node.parentElement) {
      const style = view.getComputedStyle(node);
      if (
        [style.overflow, style.overflowX, style.overflowY].some(
          (value) => value && value !== 'visible',
        )
      )
        return true;
      if (style.position && style.position !== 'static') return false;
    }
    return false;
  }

  /** Applies offsets, layer, clip containment and auto-flip to the host element. */
  private syncAnchoring(): void {
    this.setHostVar('--war-badge-offset-x', parseOffset(this.offsetX));
    this.setHostVar('--war-badge-offset-y', parseOffset(this.offsetY));
    this.setHostVar(
      '--war-badge-z-index',
      this.zIndex != null ? String(this.zIndex) : undefined,
    );
    this.toggleAttribute(
      'data-contained',
      this.placed && !this.clip && this.clippedByAncestor(),
    );
    this.bindFlip();
    this.measureFlip();
  }

  private bindFlip(): void {
    const view = this.ownerDocument.defaultView;
    if (!(this.placed && this.autoFlip && view)) {
      this.unbindFlip?.();
      return;
    }
    if (this.unbindFlip) return;
    let frame = 0;
    const schedule = (): void => {
      if (frame) return;
      frame = view.requestAnimationFrame(() => {
        frame = 0;
        this.measureFlip();
      });
    };
    view.addEventListener('scroll', schedule, { capture: true, passive: true });
    view.addEventListener('resize', schedule, { passive: true });
    const dispose = (): void => {
      view.removeEventListener('scroll', schedule, { capture: true });
      view.removeEventListener('resize', schedule);
      if (frame) view.cancelAnimationFrame(frame);
      this.unbindFlip = undefined;
      this.disposables.delete(dispose);
    };
    this.unbindFlip = dispose;
    this.disposables.add(dispose);
  }

  private measureFlip(): void {
    let x = false;
    let y = false;
    const view = this.ownerDocument.defaultView;
    const anchor =
      (this.offsetParent as HTMLElement | null) ?? this.parentElement;
    if (this.placed && this.autoFlip && this.placement && view && anchor) {
      const root = this.ownerDocument.documentElement;
      ({ x, y } = flipAxes(
        anchor.getBoundingClientRect(),
        this.getBoundingClientRect(),
        {
          width: root.clientWidth || view.innerWidth,
          height: root.clientHeight || view.innerHeight,
        },
        this.placement,
        this.direction === 'rtl',
      ));
    }
    this.toggleAttribute('data-flip-x', x);
    this.toggleAttribute('data-flip-y', y);
  }

  protected override updated(changed: PropertyValues<this>): void {
    this.setAttribute('data-health', this.health);
    if (
      changed.has('lazyParts') ||
      changed.has('resizeMode') ||
      changed.has('minSize')
    )
      this.bindObservers();
    this.reportContentChange();
    this.syncTheme();
    this.syncBaseVars();
    this.syncStates();
    this.syncAnchoring();
    this.checkContrast();
    if (changed.has('clearOn') || !this.hasBoundIntegration) this.bindClear();
    if (changed.has('aggregate') || !this.hasBoundIntegration)
      this.bindAggregate();
    this.hasBoundIntegration = true;
    if (changed.has('column'))
      this.setHostVar(
        '--war-badge-column-size',
        this.column != null ? String(this.column) : undefined,
      );
    this.toggleAttribute('data-empty', this.hideZero && this.value === 0);
    if (
      (changed.has('label') ||
        changed.has('text') ||
        changed.has('icon') ||
        changed.has('status')) &&
      !this.label.trim() &&
      !this.visibleText &&
      !this.icon
    ) {
      this.warn('a badge without visible text needs a label.');
    }
    if (!this.focusable && (this.hovered || this.focused || this.pinned)) {
      this.hideTip();
    }
    this.baseline ??= this.snapshot();
    const description = this.describe();
    if (this.lastDescription === undefined) this.lastDescription = description;
    else if (description !== this.lastDescription) {
      this.lastDescription = description;
      if (this.announce && this.announceLevel !== 'off') {
        const message =
          this.announceLevel === 'verbose' ? description : this.accessibleName;
        if (message) this.queueAnnouncement('content', message);
      }
    }
  }

  /** True when the badge has a tooltip, so it is reachable by keyboard. */
  private get focusable(): boolean {
    return this.tooltip !== '';
  }

  /** True when the badge itself is the tab stop (no inner link, button or close button). */
  private get selfFocusable(): boolean {
    return this.focusable && !this.isControl && !this.dismissible;
  }

  /** The computed accessible name: the label, else the visible text. */
  get accessibleName(): string {
    return this.labelText || this.visibleText;
  }

  /** Text form of the badge's details: kind, status and anchor. */
  private details(): string[] {
    const visible = this.visibleText;
    const parts: string[] = [];
    if (!visible && !this.icon && !this.slottedIcon)
      parts.push(this.t('badgeDot'));
    else if (NUMERIC.test(visible))
      parts.push(this.t('badgeCount', { value: visible }));
    const status = this.statusName;
    if (
      status &&
      this.statusText(status).toLowerCase() !== visible.toLowerCase()
    )
      parts.push(this.t('badgeStatusIs', { status: this.statusText(status) }));
    if (this.ribbon)
      parts.push(
        this.t('badgeRibbonAt', { corner: this.cornerText(this.ribbon) }),
      );
    else if (this.fixed)
      parts.push(
        this.t('badgeFixedTo', { corner: this.cornerText(this.fixed) }),
      );
    else if (this.placed && this.placement)
      parts.push(
        this.t('badgeAnchoredTo', { corner: this.cornerText(this.placement) }),
      );
    return parts;
  }

  /** The full state of the badge as one sentence: name, count or dot, status and anchor. */
  describe(): string {
    return [this.accessibleName, ...this.details()].filter(Boolean).join('; ');
  }

  /** Focus lands on the badge itself when it is focusable. */
  override focus(options?: FocusOptions): void {
    const base = this.renderRoot?.querySelector<HTMLElement>('[part=base]');
    if (this.selfFocusable && base) base.focus(options);
    else super.focus(options);
  }

  /** Keys the badge responds to, for help screens. */
  get keymap(): readonly (typeof BADGE_KEYMAP)[number][] {
    return BADGE_KEYMAP;
  }

  /** Pointer actions and their keyboard alternatives. */
  get keyboardAlternatives(): readonly {
    pointer: string;
    keys: readonly string[];
    label: string;
  }[] {
    return [
      {
        pointer: 'hover',
        keys: ['Tab', 'Enter', 'Space'],
        label: this.t('badgeAltHover'),
      },
      {
        pointer: 'leave',
        keys: ['Escape'],
        label: this.t('badgeAltLeave'),
      },
    ];
  }

  private snapshot(): ChangeSnapshot {
    return {
      text: this.visibleText,
      status: this.statusName ?? '',
      variant: this.statusName ? STATUSES[this.statusName].tone : this.variant,
      placement: this.placement ?? this.ribbon ?? this.fixed ?? '',
    };
  }

  /**
   * Summarises, in words, what changed since the last call (or since the badge
   * was first rendered), stores it in `changeSummary` and sends it to the
   * polite live region.
   */
  describeChanges(): string {
    const before = this.baseline ?? this.snapshot();
    const now = this.snapshot();
    const changes: string[] = [];
    const none = this.t('badgeNone');
    const statusName = (status: string): string =>
      status ? this.statusText(status as WarBadgeStatus) : none;
    if (before.text !== now.text) {
      if (NUMERIC.test(before.text) && NUMERIC.test(now.text)) {
        const delta =
          Number(normalizeDigits(now.text)) -
          Number(normalizeDigits(before.text));
        changes.push(
          this.t(delta > 0 ? 'badgeChangeCountUp' : 'badgeChangeCountDown', {
            delta: this.digits(String(Math.abs(delta))),
            from: before.text,
            to: now.text,
          }),
        );
      } else
        changes.push(
          this.t('badgeChangeText', { from: before.text, to: now.text }),
        );
    }
    if (before.status !== now.status)
      changes.push(
        before.status
          ? this.t('badgeChangeStatusFrom', {
              from: statusName(before.status),
              to: statusName(now.status),
            })
          : this.t('badgeChangeStatusSet', { to: statusName(now.status) }),
      );
    if (before.variant !== now.variant)
      changes.push(
        this.t('badgeChangeTone', { from: before.variant, to: now.variant }),
      );
    if (before.placement !== now.placement)
      changes.push(
        this.t('badgeChangeAnchor', {
          from: before.placement ? this.cornerText(before.placement) : none,
          to: now.placement ? this.cornerText(now.placement) : none,
        }),
      );
    const listed = changes.slice(0, MAX_LISTED_CHANGES);
    if (changes.length > listed.length)
      listed.push(
        this.t('badgeChangeMore', { n: changes.length - listed.length }),
      );
    const summary = listed.length
      ? this.t('badgeChanged', { changes: listed.join('; ') })
      : this.t('badgeNoChanges');
    this.baseline = now;
    this.changeSummary = summary;
    this.queueAnnouncement('summary', summary);
    return summary;
  }

  /** Groups a burst of messages (the latest per key) into one live-region update. */
  private queueAnnouncement(key: string, message: string): void {
    this.pending.set(key, message);
    this.cancel(this.messageTimer);
    this.messageTimer = this.later(() => {
      this.messageTimer = undefined;
      const message = [...this.pending.values()].join('. ');
      this.pending.clear();
      this.announcement = message;
      if (message) this.emit('announce', { message });
    }, ANNOUNCE_DELAY_MS);
  }

  override disconnectedCallback(): void {
    clearTimeout(this.messageTimer);
    this.messageTimer = undefined;
    this.pending.clear();
    super.disconnectedCallback();
  }

  private refreshTooltip(): void {
    const open =
      this.focusable &&
      !this.dismissed &&
      !this.detailsDismissed &&
      (this.hovered || (this.focused && this.showOnFocus) || this.pinned);
    const opened = open && !this.tooltipOpen;
    this.tooltipOpen = open;
    if (opened) this.interact('tooltip');
  }

  private step(message: string): void {
    if (this.announce && this.announceLevel !== 'off')
      this.queueAnnouncement('step', message);
  }

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (
      this.dismissible &&
      (event.key === 'Delete' || event.key === 'Backspace')
    ) {
      event.preventDefault();
      this.dismiss();
      return;
    }
    if (!this.focusable || event.isComposing || event.repeat) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const entry = BADGE_KEYMAP.find((item) => item.key === event.key);
    if (!entry) return;
    if (entry.action === 'dismiss-details') {
      if (!this.tooltipOpen) return;
      this.detailsDismissed = true;
      this.pinned = false;
      event.stopPropagation();
      this.step('Details dismissed');
    } else {
      // Inner links and buttons keep Enter and Space for their own action.
      if (!this.selfFocusable) return;
      event.preventDefault();
      if (this.tooltipOpen) {
        this.detailsDismissed = true;
        this.pinned = false;
        this.step('Details hidden');
      } else {
        this.detailsDismissed = false;
        this.pinned = true;
        this.step(`Details shown: ${this.tooltip}`);
      }
    }
    this.refreshTooltip();
    this.emit('key-action', { key: event.key, action: entry.action });
  };

  private readonly handleFocus = (): void => {
    this.focused = true;
    this.detailsDismissed = false;
    this.refreshTooltip();
  };

  private readonly handleBlur = (): void => {
    this.focused = this.pinned = this.detailsDismissed = false;
    this.refreshTooltip();
  };

  private readonly handlePointerEnter = (event: Event): void => {
    // Touch has no hover: the tooltip is reached through focus instead.
    if ((event as PointerEvent).pointerType === 'touch') return;
    this.detailsDismissed = false;
    clearTimeout(this.tipTimer);
    const enter = (): void => {
      this.tipTimer = undefined;
      this.hovered = true;
      this.refreshTooltip();
    };
    if (this.tooltipDelay === 0 || !this.focusable) enter();
    else this.tipTimer = setTimeout(enter, this.tooltipDelay);
  };

  private readonly handlePointerLeave = (): void => {
    clearTimeout(this.tipTimer);
    this.tipTimer = undefined;
    this.hovered = this.detailsDismissed = false;
    this.refreshTooltip();
  };

  /** The validated custom colour or gradient, if any. */
  private get customFill():
    { value: string; kind: 'solid' | 'gradient' } | undefined {
    const value = String(this.color ?? '').trim();
    if (isValidColor(value)) return { value, kind: 'solid' };
    if (isValidGradient(value)) return { value, kind: 'gradient' };
    return undefined;
  }

  private get customForeground(): string | undefined {
    const value = String(this.foreground ?? '').trim();
    return isValidColor(value) ? value : undefined;
  }

  /** Glyph of a built-in icon name; any other text is shown as given. */
  private get iconGlyph(): string {
    return Object.prototype.hasOwnProperty.call(WAR_BADGE_ICONS, this.icon)
      ? WAR_BADGE_ICONS[this.icon as WarBadgeIcon]
      : this.icon;
  }

  private get statusName(): WarBadgeStatus | undefined {
    return this.status && this.status in STATUSES ? this.status : undefined;
  }

  private get visibleText(): string {
    return (
      this.slottedText ||
      this.counterText ||
      this.text.trim() ||
      this.statusName ||
      ''
    );
  }

  /** Advisory contrast check of the custom colour against the text colour. */
  private checkContrast(): void {
    const fill = this.customFill;
    let warning = false;
    if (fill && (fill.kind === 'gradient' || this.appearance === 'filled')) {
      const base = this.renderRoot.querySelector<HTMLElement>('[part=base]');
      const foreground =
        this.customForeground ??
        (base
          ? this.ownerDocument.defaultView?.getComputedStyle(base).color
          : undefined);
      if (foreground) {
        const ratios = (
          fill.kind === 'gradient' ? colorStops(fill.value) : [fill.value]
        )
          .map((stop) => contrastRatio(stop, foreground))
          .filter((ratio): ratio is number => ratio !== undefined);
        warning = ratios.length > 0 && Math.min(...ratios) < MIN_CONTRAST;
      }
    }
    if (warning !== this.hasAttribute('data-contrast-warning'))
      this.toggleAttribute('data-contrast-warning', warning);
    if (warning)
      this.warn(
        `the custom colour has less than ${MIN_CONTRAST}:1 contrast with its text.`,
      );
  }

  private readonly handleSlot = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    const nodes = slot.assignedNodes({ flatten: true });
    if (slot.name === 'icon') {
      this.slottedIcon = nodes.length > 0;
    } else if (slot.name === 'tooltip') {
      this.slottedTooltip = nodes.length > 0;
    } else if (slot.name === 'empty') {
      this.slottedEmpty = nodes.length > 0;
    } else {
      this.slottedText = nodes
        .map((node) => node.textContent ?? '')
        .join('')
        .trim();
    }
  };

  /** Time budget in milliseconds for one render. */
  private get budget(): number {
    const value = Number(this.renderBudget);
    return Number.isFinite(value) && value > 0
      ? value
      : DEFAULT_RENDER_BUDGET_MS;
  }

  /** Render timing since the badge was created. */
  get perf(): WarBadgePerf {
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

  /** Stops rendering; changes are applied together on `resume()`. */
  pause(): void {
    this.paused = true;
    this.setAttribute('paused', '');
  }

  /** Applies the changes made while paused in one render. */
  resume(): void {
    this.paused = false;
    this.removeAttribute('paused');
    this.requestUpdate();
  }

  /** Sets several properties in one render; unknown names are ignored. Returns when rendered. */
  updateData(changes: Readonly<Record<string, unknown>>): Promise<boolean> {
    const known = WarBadge.properties as Record<string, { state?: boolean }>;
    for (const [name, value] of Object.entries(changes)) {
      if (known[name] && !known[name].state)
        (this as unknown as Record<string, unknown>)[name] = value;
      else this.warn(`updateData ignored unknown property "${name}".`);
    }
    return this.updateComplete;
  }

  /** Removes the badge, stops every observer and timer and returns focus to `focusReturn`. */
  destroy(): void {
    let focused = false;
    try {
      focused = this.matches(':focus-within');
    } catch {
      focused = false;
    }
    this.remove();
    this.unbindObservers();
    this.log.clear();
    if (focused) this.focusReturn?.focus();
  }

  /** Counters of the observers shared by every badge on the page. */
  static observerStats(): ReturnType<typeof sharedObserverStats> {
    return sharedObserverStats();
  }

  /** The reference states used for screenshot and accessibility checks. */
  static get referenceStates(): readonly WarBadgeReferenceState[] {
    return WAR_BADGE_REFERENCE_STATES;
  }

  private bindObservers(): void {
    this.unbindObservers();
    if (this.lazyParts && !this.partsReady) {
      this.stopVisible = observeVisibility(this, (visible) => {
        if (visible) this.partsReady = true;
      });
      if (this.partsReady) this.unbindObservers();
    }
    if (this.resizeMode === 'observe' || this.resizeMode === 'adapt')
      this.stopSize = observeSize(this, (size) => {
        this.lastSize = size;
        this.compact =
          this.resizeMode === 'adapt' &&
          this.minSize > 0 &&
          size.width < this.minSize;
      });
  }

  private unbindObservers(): void {
    this.stopVisible?.();
    this.stopVisible = undefined;
    this.stopSize?.();
    this.stopSize = undefined;
  }

  /** The view state: `ready`, `empty`, `loading`, `partial`, `invalid` or `error`. */
  get health(): WarBadgeHealth {
    if (this.errorInfo) return 'error';
    if (this.loading || (this.isAsync && this.asyncStatus === 'loading'))
      return 'loading';
    if (this.isInvalid) return 'invalid';
    if (this.isAsync && this.asyncStatus === 'error') return 'partial';
    if (this.baseContent.display === '' && this.hasNoContent) return 'empty';
    return 'ready';
  }

  /** What went wrong last, or `undefined`. */
  get errorState(): WarBadgeErrorState | undefined {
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
    if (!same)
      this.emit<WarBadgeErrorDetail>('error', {
        source: fault.source,
        error: fault.error,
        recoverable: true,
      });
  }

  /** Clears the error state and renders again; returns true when there was an error. */
  retry(): boolean {
    const had = this.errorInfo !== undefined;
    this.errorInfo = undefined;
    this.pendingFault = undefined;
    this.faultCount = 0;
    this.requestUpdate();
    return had;
  }

  /** Registers a rarely used feature; it loads on first use (`loadFeature`) or at once when `lazy` is false. */
  registerFeature(name: string, loader: () => Promise<unknown>): void {
    this.features.set(name, { loader, state: 'idle', loads: 0 });
    this.syncFeatures();
    if (!this.lazy) void this.loadFeature(name);
  }

  /** Loads a feature once; concurrent calls share the load. Resolves to true when it is ready. */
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
    return (feature.state as WarBadgeFeatureState) === 'ready';
  }

  /** The registered features and their load state. */
  get featureList(): WarBadgeFeature[] {
    return [...this.features].map(([name, f]) => ({
      name,
      state: f.state,
      loads: f.loads,
    }));
  }

  private syncFeatures(): void {
    this.featureStates = Object.fromEntries(
      [...this.features].map(([name, f]) => [name, f.state]),
    );
  }

  /** Recent events (`war-*`) in order, newest last. Empty when `testHooks` is off. */
  get eventLog(): readonly WarBadgeLogEntry[] {
    return this.log.entries;
  }

  /** The complete public state in one plain object. */
  getState(): WarBadgeSnapshot {
    const info = this.content;
    return {
      health: this.health,
      display: info.display,
      full: info.full,
      value: this.value,
      count: this.count,
      text: this.text,
      status: this.status,
      variant: this.variant,
      disabled: this.disabled,
      dismissed: this.dismissed,
      loading: this.loading,
      paused: this.paused,
      summarised: this.maxPoints > 0 && (info.count ?? 0) > this.maxPoints,
      compact: this.compact,
      partsReady: this.partsReady,
      connected: this.isConnected,
      error: this.errorInfo,
      features: this.featureList,
      perf: this.perf,
    };
  }

  /** Local timings, events and warnings for debugging. Warnings are kept only when diagnostics are on. */
  diagnostics(): WarBadgeDiagnostics {
    return {
      perf: this.perf,
      events: this.log.entries,
      warnings: this.diagnosticsOn ? this.warnings.entries : [],
      state: this.getState(),
    };
  }

  /** Data-driven list of badges; entries are validated and keyed. */
  declare items: readonly WarBadgeItem[] | undefined;

  private get validItems(): Array<{ item: WarBadgeItem; key: string }> {
    const list: readonly unknown[] = Array.isArray(this.items)
      ? this.items
      : [];
    const seen = new Set<string>();
    const valid: Array<{ item: WarBadgeItem; key: string }> = [];
    list.forEach((entry, index) => {
      if (entry === null || typeof entry !== 'object') {
        this.warn(`invalid item at ${index} ignored.`);
        return;
      }
      const item = entry as WarBadgeItem;
      if (item.hidden === true) return;
      let key = String(item.key ?? index);
      while (seen.has(key)) key = `${key}~`;
      seen.add(key);
      valid.push({ item, key });
    });
    return valid;
  }

  private itemText(item: WarBadgeItem): string {
    const value = parseCount(item.value);
    const text = typeof item.text === 'string' ? item.text.trim() : '';
    return text || (value === undefined ? '' : String(value));
  }

  /** Name, value, position and state of every visible item. */
  get itemStates(): WarBadgeItemState[] {
    const valid = this.validItems;
    return valid.map(({ item, key }, index) => {
      const label = typeof item.label === 'string' ? item.label.trim() : '';
      const tone = String(item.variant ?? 'neutral');
      return {
        key,
        name: label || this.itemText(item),
        value: parseCount(item.value),
        position: index + 1,
        size: valid.length,
        state: [
          item.selected ? 'selected' : '',
          item.disabled ? 'disabled' : '',
        ]
          .filter(Boolean)
          .join(', '),
        variant: /^[a-z-]+$/.test(tone) ? tone : 'neutral',
      };
    });
  }

  private renderItems() {
    const valid = this.validItems;
    const states = this.itemStates;
    return html`<span
      part="items"
      role="list"
      aria-label=${ifDefined(this.label.trim() || undefined)}
      >${repeat(
        states,
        (state) => state.key,
        (state, index) => {
          const item = (valid[index] as { item: WarBadgeItem }).item;
          const shown = this.itemText(item);
          return html`<span
            part="item"
            role="listitem"
            aria-posinset=${state.position}
            aria-setsize=${state.size}
            aria-label=${ifDefined(state.name !== shown ? state.name : undefined)}
            aria-disabled=${ifDefined(item.disabled ? 'true' : undefined)}
            aria-current=${ifDefined(item.selected ? 'true' : undefined)}
            data-key=${state.key}
            data-variant=${state.variant}
            ?data-selected=${item.selected === true}
            ?data-disabled=${item.disabled === true}
            >${shown}</span
          >`;
        },
      )}</span
    >`;
  }

  override render() {
    try {
      const view = this.renderView();
      this.lastGoodView = view;
      return view;
    } catch (error) {
      this.recordFault('render', error);
      return (this.lastGoodView ??
        html`<span part="base" data-error role="status"
          >${this.t('badgeError')}</span
        >`) as ReturnType<typeof html>;
    }
  }

  /** Visually hidden sentence for loading, invalid, partial, error and feature states. */
  private renderStateMessage() {
    const health = this.health;
    const features = Object.entries(this.featureStates);
    const parts: string[] = [];
    if (health === 'loading') parts.push(this.t('badgeLoading'));
    else if (health === 'invalid' && !this.invalidContent.trim())
      parts.push(this.t('badgeInvalid'));
    else if (health === 'partial') parts.push(this.t('badgePartial'));
    else if (health === 'error') parts.push(this.t('badgeError'));
    for (const [name, state] of features) {
      if (state === 'loading')
        parts.push(this.t('badgeFeatureLoading', { name }));
      if (state === 'failed')
        parts.push(this.t('badgeFeatureFailed', { name }));
    }
    return parts.length
      ? html`<span class="sr-only" part="state-message" role="status"
          >${parts.join(' ')}</span
        >`
      : nothing;
  }

  private renderView() {
    if (this.validItems.length > 0) return this.renderItems();
    const status = this.statusName;
    const definition = status ? STATUSES[status] : undefined;
    const variant = definition?.tone ?? this.variant;
    const custom = this.customFill;
    const customSize = parseCustomSize(this.size);
    const keyword = enumOr(this.size, BADGE_SIZES, undefined);
    const visible = this.visibleText;
    const label = this.label.trim();
    const replaced =
      label !== '' && label.toLowerCase() !== visible.toLowerCase();
    const spokenStatus =
      status !== undefined && !replaced && visible.toLowerCase() !== status;
    const showIcon = this.icon !== '' || this.slottedIcon;
    const empty = this.isEmpty;
    const parts = !this.lazyParts || this.partsReady;
    const counter = this.counterText;
    const delta = this.deltaInfo;
    const suffix = this.suffixText;
    const asyncLoading = this.isAsync && this.asyncStatus === 'loading';
    const info = this.content;
    const fullTitle =
      this.value == null &&
      info.display !== '' &&
      `${info.full}${suffix}` !== info.display
        ? `${info.full}${suffix}`
        : undefined;
    const text =
      this.slottedText || counter || this.text.trim() || status || '';
    const numeric = NUMERIC_TEXT.test(text);
    const stateText = [
      this.selected ? 'selected' : '',
      this.disabled ? 'disabled' : '',
    ]
      .filter(Boolean)
      .join(', ');
    const control = this.isControl;
    const focusable = this.focusable;
    const selfFocusable = this.selfFocusable;
    const valueLive = this.live && counter !== undefined;
    const slotTip = this.slottedTooltip && !focusable;
    const describedby = focusable || slotTip ? 'tooltip' : undefined;
    const details = this.details().join('; ');
    const mode = this.textAlternative;
    const alternative =
      mode === 'hidden' ? '' : mode === 'visible' ? this.describe() : details;
    const baseDescribedBy =
      [
        alternative ? 'description' : '',
        selfFocusable || slotTip ? 'tooltip' : '',
      ]
        .filter(Boolean)
        .join(' ') || undefined;
    const content = html`${
        replaced ? html`<span class="sr-only">${label}</span>` : nothing
      }
      ${stateText ? html`<span class="sr-only">(${stateText}) </span>` : nothing}
      ${
        spokenStatus && !replaced
          ? html`<span class="sr-only">${status}: </span>`
          : nothing
      }
      ${
        definition
          ? html`<span part="status" aria-hidden="true"
              >${definition.glyph}</span
            >`
          : nothing
      }
      <span part="icon" aria-hidden="true" ?hidden=${!showIcon}
        ><slot name="icon" @slotchange=${this.handleSlot}
          >${this.iconGlyph}</slot
        ></span
      >
      <span
        part="label"
        data-testid=${ifDefined(WarBadge.testHooks ? 'war-badge-label' : undefined)}
        aria-hidden=${ifDefined(replaced || valueLive ? 'true' : undefined)}
        ><span part=${ifDefined(numeric ? 'count' : undefined)}
          ><slot @slotchange=${this.handleSlot}
            >${
              counter ??
              pseudoLabel(
                truncate(this.text.trim(), this.maxCharsValue) || status,
                this.pseudoLocale,
              )
            }</slot
          ></span
        ></span
      >${
        this.summarisedExact
          ? html`<span class="sr-only"> (${this.summarisedExact})</span>`
          : nothing
      }${suffix && !this.compact ? html`<span part="suffix">${suffix}</span>` : nothing}${
        delta && parts && !this.compact
          ? html`<span part="delta" aria-hidden="true">${delta.text}</span>`
          : nothing
      }
      <span
        part="dot"
        aria-hidden="true"
        ?hidden=${!empty || this.slottedEmpty}
      ></span>
      <span part="empty" ?hidden=${!empty || !this.slottedEmpty}
        ><slot name="empty" @slotchange=${this.handleSlot}></slot
      ></span>`;
    let body = content;
    if (control && this.isLink) {
      body = html`<a
        part="control"
        href=${ifDefined(this.disabled ? undefined : safeHref(this.href))}
        target=${ifDefined(this.target || undefined)}
        rel=${ifDefined(
          this.rel || (this.target === '_blank' ? 'noopener' : undefined),
        )}
        role=${ifDefined(this.disabled ? 'link' : undefined)}
        tabindex=${ifDefined(this.disabled ? -1 : undefined)}
        aria-disabled=${ifDefined(this.disabled ? 'true' : undefined)}
        aria-describedby=${ifDefined(describedby)}
        @click=${this.handleControlClick}
        >${content}</a
      >`;
    } else if (control) {
      body = html`<button
        part="control"
        type="button"
        ?disabled=${this.disabled}
        aria-describedby=${ifDefined(describedby)}
        @click=${this.handleControlClick}
      >
        ${content}
      </button>`;
    }
    return html`<span
        part="base"
        role=${ifDefined(
          this.live && !valueLive
            ? 'status'
            : selfFocusable
              ? 'group'
              : undefined,
        )}
        tabindex=${ifDefined(selfFocusable ? '0' : undefined)}
        aria-label=${ifDefined(
          selfFocusable && this.accessibleName
            ? this.accessibleName
            : undefined,
        )}
        aria-describedby=${ifDefined(baseDescribedBy)}
        title=${ifDefined(
          fullTitle ??
            (visible && !replaced && !focusable && !slotTip
              ? visible
              : undefined),
        )}
        aria-busy=${ifDefined(this.loading || asyncLoading ? 'true' : undefined)}
        ?data-empty=${empty}
        ?data-selected=${this.selected}
        ?data-loading=${this.loading || asyncLoading}
        ?data-error=${this.isAsync && this.asyncStatus === 'error'}
        ?data-dot=${this.dot}
        data-trend=${ifDefined(delta?.trend)}
        ?data-interactive=${control || this.dismissible || focusable}
        ?data-clickable=${control && !this.disabled}
        ?data-disabled=${this.disabled}
        @pointerenter=${this.handlePointerEnter}
        @pointerleave=${this.handlePointerLeave}
        @focus=${this.handleFocus}
        @focusin=${this.handleFocus}
        @blur=${this.handleBlur}
        @focusout=${this.handleBlur}
        @keydown=${this.handleKeydown}
        data-variant=${variant}
        data-appearance=${this.appearance}
        data-shape=${this.shape}
        data-elevation=${this.elevation}
        data-custom=${ifDefined(custom?.kind)}
        ?data-custom-size=${!keyword && customSize !== undefined}
        ?data-ring=${this.ring || this.bordered}
        ?data-bordered=${this.bordered}
        ?data-pulse=${this.pulse && parts}
        ?data-compact=${this.compact}
        data-testid=${ifDefined(WarBadge.testHooks ? 'war-badge' : undefined)}
      >
        ${body} ${this.renderStateMessage()}
        ${
          valueLive
            ? html`<span class="sr-only" role="status">${this.announced}</span>`
            : nothing
        }
        ${
          this.dismissible
            ? html`<button
                part="dismiss"
                type="button"
                aria-label=${this.dismissLabel.trim() || 'Dismiss'}
                aria-describedby=${ifDefined(control ? undefined : describedby)}
                ?disabled=${this.disabled}
                @click=${this.handleDismissClick}
              >
                <span aria-hidden="true">✕</span>
              </button>`
            : nothing
        }
        <span
          part=${slotTip ? 'tooltip' : 'tooltip-slot'}
          id=${ifDefined(slotTip ? 'tooltip' : undefined)}
          role=${ifDefined(slotTip ? 'tooltip' : undefined)}
          ?hidden=${!slotTip}
          ><slot name="tooltip" @slotchange=${this.handleSlot}></slot
        ></span>
        ${
          focusable
            ? html`<span
                id="tooltip"
                part="tooltip"
                role="tooltip"
                ?hidden=${!this.tooltipOpen}
                ><span part="tooltip-content">${this.tooltip}</span></span
              >`
            : nothing
        }
      </span>
      ${
        alternative
          ? html`<span
              id="description"
              part="description"
              ?data-visible=${mode === 'visible'}
              ?hidden=${mode !== 'visible'}
              >${alternative}</span
            >`
          : nothing
      }
      <span part="announcer" aria-live="polite" aria-atomic="true"
        >${this.announcement}</span
      >`;
  }
}

defineWarElement('badge', WarBadge);
