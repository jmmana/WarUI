import {
  css,
  html,
  nothing,
  svg,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { keyed } from 'lit/directives/keyed.js';
import { styleMap } from 'lit/directives/style-map.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { WarElement } from '../../base/war-element.js';
import { clamp, enumOr, toneStyles } from '../../base/variants.js';
import { isValidColor } from '../badge/war-badge.js';
import { safeUrl } from '../chip/war-chip.js';
import { Messages } from '@warlockcode/warui-core';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { abbreviateLocaleLabel, formatLocaleDate, formatLocaleNumber, pseudoLocalize, sortLocaleLabels, textDirection } from './avatar-locale.js';
import {
  RESOLVER_TTL_MS,
  clearFailure,
  clearResolved,
  colorFromName,
  getInitials,
  hasRecentFailure,
  isSafeImageSource,
  isSafeSrcset,
  getInitialsWithRules,
  normalizeInitials,
  parseFocalPoint,
  recordFailure,
  resolveCached,
  resolveCrossOrigin,
  resolveKind,
  resolveReferrerPolicy,
  resolveSprite,
  teamTiles,
  type ResolvedSprite,
  type TeamTile,
  type WarAvatarCrossOrigin,
  type WarAvatarKind,
  type WarAvatarMember,
  type WarAvatarNameRules,
  type WarAvatarReferrerPolicy,
  type WarAvatarResolver,
  type WarAvatarSprite,
} from './avatar-helpers.js';
import {
  AVATAR_COLOR_SCALES,
  AVATAR_DENSITIES,
  AVATAR_STATES,
  AVATAR_THEMES,
  applyAvatarTokens,
  avatarPalette,
  createAvatarTheme,
  defaultAvatarTokens,
  exportAvatarTokens,
  type WarAvatarBrand,
  type WarAvatarBrandTheme,
  type WarAvatarColorScale,
  type WarAvatarDensity,
  type WarAvatarStateName,
  type WarAvatarTheme,
} from './avatar-theme.js';
import { en as avatarEnglish } from '@warlockcode/warui-core/i18n/messages/avatar';
import { registerMessages } from '../../base/messages.js';

registerMessages('avatar', 'en', avatarEnglish);

const PLACEHOLDERS = ['skeleton', 'blur', 'none', 'silhouette'] as const;
const MAX_PLACEHOLDER_DELAY = 10_000;
const DEFAULT_ANONYMOUS_LABEL = 'Anonymous user';
const AVATAR_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
const AVATAR_SHAPES = ['circle', 'rounded', 'square'] as const;
const AVATAR_RINGS = ['solid', 'gradient'] as const;
const AVATAR_CORNERS = [
  'top-start',
  'top-end',
  'bottom-start',
  'bottom-end',
] as const;
const AVATAR_CASES = ['upper', 'lower', 'none'] as const;
const AVATAR_FITS = ['cover', 'contain'] as const;
const AVATAR_PADDINGS = ['none', 'xs', 'sm', 'md', 'lg'] as const;
const MIN_CUSTOM_SIZE = 16;
const MAX_CUSTOM_SIZE = 256;
const MAX_ELEVATION = 2;
const DEFAULT_BADGE_MAX = 99;
const MAX_BADGE_MAX = 999;
const MAX_BADGE_TEXT = 3;
const MAX_TOOLTIP_DELAY = 5000;

/** Presence vocabulary: the tone and the non-colour glyph of each status. */
const PRESENCE = {
  online: { tone: 'success', glyph: '●' },
  away: { tone: 'warning', glyph: '◐' },
  busy: { tone: 'danger', glyph: '⊘' },
  offline: { tone: 'neutral', glyph: '○' },
} as const;
const PRESENCE_NAMES = Object.keys(PRESENCE) as WarAvatarPresence[];

/** Role marks: the tone, glyph and spoken name of each mark. */
const ROLE_MARKS = {
  verified: { tone: 'primary', glyph: '✓' },
  staff: { tone: 'neutral', glyph: '★' },
  crown: { tone: 'warning', glyph: '♛' },
} as const;
const ROLE_MARK_NAMES = Object.keys(ROLE_MARKS) as WarAvatarRoleMark[];
const DEFAULT_TOOLTIP_DELAY = 400;
const STATUSES = {
  online: { text: 'Online', glyph: '●' },
  away: { text: 'Away', glyph: '◐' },
  busy: { text: 'Busy', glyph: '■' },
  offline: { text: 'Offline', glyph: '○' },
} as const satisfies Record<string, { text: string; glyph: string }>;
const STATUS_NAMES = Object.keys(STATUSES) as WarAvatarStatus[];
const TEXT_ALTERNATIVES = ['sr-only', 'visible', 'hidden'] as const;
const ANNOUNCE_LEVELS = ['off', 'brief', 'verbose'] as const;
const MOTIONS = ['auto', 'reduce', 'full'] as const;
/** Changes within this window are announced as one message. */
const GROUP_MS = 150;

export type WarAvatarState = 'idle' | 'loading' | 'loaded' | 'error';
export type WarAvatarPlaceholder = (typeof PLACEHOLDERS)[number];
export type WarAvatarFallbackKind = 'initials' | 'icon';
export type WarAvatarErrorReason =
  'load' | 'cached' | 'invalid-src' | 'resolver' | 'sprite';
export type WarAvatarSize = (typeof AVATAR_SIZES)[number];
export type WarAvatarShape = (typeof AVATAR_SHAPES)[number];
export type WarAvatarStatus = keyof typeof STATUSES;
export type WarAvatarTextAlternative = (typeof TEXT_ALTERNATIVES)[number];
export type WarAvatarAnnounceLevel = (typeof ANNOUNCE_LEVELS)[number];
export type WarAvatarMotion = (typeof MOTIONS)[number];

/** One documented key of the avatar. */
export interface WarAvatarKeyBinding {
  key: string;
  action: 'activate' | 'dismiss';
  description: string;
}

/** A pointer action and the keyboard path that does the same. */
export interface WarAvatarKeyboardAlternative {
  pointer: 'click' | 'hover';
  keys: readonly string[];
  label: string;
}
export type WarAvatarRing = (typeof AVATAR_RINGS)[number];
export type WarAvatarCorner = (typeof AVATAR_CORNERS)[number];
export type WarAvatarInitialsCase = (typeof AVATAR_CASES)[number];
export type WarAvatarFit = (typeof AVATAR_FITS)[number];
export type WarAvatarPadding = (typeof AVATAR_PADDINGS)[number];
export type WarAvatarPresence = keyof typeof PRESENCE;
export type WarAvatarRoleMark = keyof typeof ROLE_MARKS;
export type WarAvatarFontScale = 'sm' | 'md' | 'lg';

export interface WarAvatarErrorDetail {
  src: string;
  reason: WarAvatarErrorReason;
}

export interface WarAvatarLoadDetail {
  src: string;
}

export interface WarAvatarFallbackDetail {
  kind: WarAvatarFallbackKind;
}

export interface WarAvatarStatusChangeDetail {
  state: WarAvatarState;
  previous: WarAvatarState;
}

/** Detail of `war-click`. */
export interface WarAvatarClickDetail {
  value: string;
  name: string;
  kind: WarAvatarKind;
  href: string | undefined;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

/** Detail of `war-select`. */
export interface WarAvatarSelectDetail {
  value: string;
  name: string;
  selected: boolean;
}

/** Result of the optional identity copy action. */
export interface WarAvatarCopyDetail {
  value: string;
  copied: boolean;
}

/** Opt-in render diagnostic emitted after an avatar update completes. */
export interface WarAvatarPerformanceDetail {
  duration: number;
  budget: number;
  withinBudget: boolean;
  renderCount: number;
}

/** Typed payloads of every event of `war-avatar`. */
export interface WarAvatarEventMap {
  'war-load': CustomEvent<WarAvatarLoadDetail>;
  'war-error': CustomEvent<WarAvatarErrorDetail>;
  'war-fallback': CustomEvent<WarAvatarFallbackDetail>;
  'war-status-change': CustomEvent<WarAvatarStatusChangeDetail>;
  'war-click': CustomEvent<WarAvatarClickDetail>;
  'war-select': CustomEvent<WarAvatarSelectDetail>;
  'war-copy': CustomEvent<WarAvatarCopyDetail>;
  'war-perf': CustomEvent<WarAvatarPerformanceDetail>;
}

type Display = 'image' | 'initials' | 'placeholder';

interface Snapshot {
  name: string;
  display: Display;
  initials: string;
  status: WarAvatarStatus | undefined;
  selected: boolean;
}

function displayText(snapshot: Snapshot): string {
  return snapshot.display === 'image'
    ? 'the image'
    : snapshot.display === 'initials'
      ? `initials ${snapshot.initials}`
      : 'a placeholder';
}

function changesBetween(prev: Snapshot, next: Snapshot): string[] {
  const changes: string[] = [];
  if (prev.name !== next.name)
    changes.push(next.name ? `Name changed to ${next.name}` : 'Name removed');
  if (prev.display !== next.display || prev.initials !== next.initials) {
    if (prev.display !== next.display || next.display === 'initials')
      changes.push(`Now showing ${displayText(next)}`);
  }
  if (prev.status !== next.status) {
    changes.push(
      next.status === undefined
        ? 'Status removed'
        : prev.status === undefined
          ? `Status is now ${STATUSES[next.status].text}`
          : `Status changed from ${STATUSES[prev.status].text} to ${STATUSES[next.status].text}`,
    );
  }
  if (prev.selected !== next.selected)
    changes.push(next.selected ? 'Selected' : 'No longer selected');
  return changes;
}

function summarize(changes: readonly string[]): string {
  if (!changes.length) return 'No changes.';
  const shown = changes.slice(0, 3).join('. ');
  const rest = changes.length - 3;
  return rest > 0
    ? `${shown}. And ${rest} more change${rest > 1 ? 's' : ''}.`
    : `${shown}.`;
}

const defaultOn = {
  fromAttribute: (value: string | null): boolean => value !== 'false',
};

let avatarId = 0;

/** Applies the casing to initials; `none` keeps the text as written. */
function applyCase(text: string, casing: WarAvatarInitialsCase): string {
  if (casing === 'upper') return text.toLocaleUpperCase();
  if (casing === 'lower') return text.toLocaleLowerCase();
  return text;
}

const isLetterOrDigit = (char: string): boolean => /[\p{L}\p{N}]/u.test(char);

/** Initials as written (no casing applied): first letter of the first and last word. */
function writtenInitials(name: string): string {
  const letters = name
    .trim()
    .split(/[\s\u200b]+/u)
    .map((word) => Array.from(word).find(isLetterOrDigit))
    .filter((char): char is string => char !== undefined);
  if (letters.length === 0) return '';
  return letters.length === 1
    ? (letters[0] as string)
    : `${letters[0]}${letters[letters.length - 1]}`;
}

/**
 * Up to two initials from a name (first letter of the first and last word),
 * upper-cased by default; `casing` picks `upper | lower | none`.
 */
export function initialsOf(
  name: unknown,
  casing: WarAvatarInitialsCase = 'upper',
): string {
  if (typeof name !== 'string') return '';
  if (casing === 'none') return writtenInitials(name);
  return applyCase(getInitials(name), casing);
}

/**
 * Formats a badge value: counts above `max` are capped (`99+`), zero and empty
 * values are hidden (empty string), other text is shortened.
 */
export function formatBadge(value: unknown, max = DEFAULT_BADGE_MAX): string {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  const text = String(value).trim();
  if (text === '') return '';
  if (/^-?\d+(?:\.\d+)?$/.test(text)) {
    const count = Math.floor(Number(text));
    if (!Number.isFinite(count) || count <= 0) return '';
    return count > max ? `${max}+` : String(count);
  }
  return Array.from(text).slice(0, MAX_BADGE_TEXT).join('');
}

function parseCustomSize(value: unknown): number | undefined {
  const text = typeof value === 'number' ? String(value) : value;
  if (typeof text !== 'string') return undefined;
  const match = /^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/.exec(text);
  if (!match) return undefined;
  return clamp(Number(match[1]), MIN_CUSTOM_SIZE, MAX_CUSTOM_SIZE);
}

/**
 * Avatar that shows a picture and falls back to initials or an icon; it can
 * also be a link, a button or a selectable item, and show a tooltip with the name.
 * @tag war-avatar
 * @attr {string} src - Image URL. Only relative, http(s), blob and `data:image/` URLs are loaded; anything else raises `war-error` and shows the fallback.
 * @attr {string} alt - Accessible name. Without it the `name` is used. With neither, the avatar is decorative (`aria-hidden`).
 * @attr {string} name - Person name; source of the initials, of the colour, of the tooltip text and the accessible name.
 * @attr {string} last-seen - ISO timestamp appended to the tooltip as locale-aware relative time.
 * @attr {string} copy-value - Identity value copied by `copyIdentity()`; defaults to the resolved avatar value.
 * @attr {boolean} perf - Emits an opt-in `war-perf` diagnostic after each update.
 * @attr {number} render-budget - Render budget in milliseconds (default 16.7).
 * @attr {string} test-id - Stable value reflected as `data-testid` for tests and automation.
 * @attr {string} value - Identifier reported by events (default: the name).
 * @attr {string} initials - Explicit initials (at most two characters) that override the name.
 * @attr {string} fallback-icon - Text or glyph shown instead of the built-in icon when neither image nor name is available. Use the `icon` slot for markup.
 * @attr {boolean} loading - Set by the component while the image loads (read-only).
 * @attr {WarAvatarPlaceholder} placeholder - Shown while loading: `skeleton | blur | none`. Invalid values fall back to `skeleton`. `silhouette` shows a neutral silhouette (named "Unknown user") when there is no image, name or initials.
 * @attr {number} placeholder-delay - Milliseconds to wait before the placeholder shows, so fast loads never flash. Default 100.
 * @attr {string} srcset - Image candidates for pixel densities and widths; the browser picks one.
 * @attr {string} sizes - Display size hint used together with `srcset`.
 * @attr {boolean} lazy - Defer loading until the avatar is near the viewport.
 * @attr {boolean} color-from-name - Use a stable background colour derived from `name` for the fallback.
 * @attr {WarAvatarTheme} theme - `auto | light | dark | high-contrast`; auto follows the page or system theme without script-driven colour changes.
 * @attr {WarAvatarDensity} density - Optional `compact | comfortable | spacious` density; otherwise inherits `data-war-density` from the nearest region.
 * @attr {WarAvatarColorScale} color-scale - Token palette for names: `accessible | sequential | diverging | warm | cool`.
 * @attr {WarAvatarFontScale} font-scale - Label scale: `sm | md | lg`; independent of avatar size.
 * @attr {string} identity - Email or id passed to `resolver` when no `src` is set.
 * @attr {string} focal-point - Percentages `"x% y%"` (0–100) that stay visible when the image is cropped. Out-of-range values are clamped.
 * @attr {WarAvatarCrossOrigin} cross-origin - `anonymous | use-credentials`. Omitted by default.
 * @attr {WarAvatarReferrerPolicy} referrer-policy - Referrer policy of the image request. Default `strict-origin-when-cross-origin`.
 * @attr {string} label - Visible name shown beside the avatar (list-row layout). Truncates with an ellipsis.
 * @attr {string} subtitle - Secondary line under the label. Optional.
 * @attr {boolean} anonymous - Anonymous or removed user: shows a neutral icon and never uses `src`, `name`, `initials` or `identity`.
 * @attr {string} anonymous-label - Translatable accessible name of an anonymous avatar. Default "Anonymous user".
 * @attr {WarAvatarKind} kind - `person | bot | system`. Bots and system accounts get a distinct shape and a mark. Unknown values mean `person`.
 * @attr {string} kind-label - Translatable word appended to the accessible name of a bot or system account. Default is the kind.
 * @attr {string} initials-locale - BCP 47 tag; family-name-first locales (such as `ja`, `zh`, `ko`) put the family initial first. Unknown tags are ignored.
 * @attr {number} index - Zero-based tile of `sprite`, read row by row.
 * @prop {WarAvatarNameRules} nameRules - Rules for particles, prefixes and hyphens used to derive initials.
 * @prop {WarAvatarMember[]} members - Team avatar: a collage of up to four tiles (more than four show `+N`). Takes precedence over `src`.
 * @prop {WarAvatarSprite} sprite - Sprite sheet `{ src, columns, rows }`; one request serves many avatars. Used when `src` and `srcset` are empty.
 * @attr {string} size - `xs | sm | md | lg | xl` or a custom pixel size such as `72` or `72px` (16 to 256); invalid values fall back to `md`. Initials scale with the size.
 * @attr {WarAvatarShape} shape - `circle | rounded | square`; invalid values fall back to `circle`.
 * @attr {WarTone} tone - Semantic colour role of the fallback. Invalid values are ignored.
 * @attr {string} href - Makes the avatar a link; `javascript:` and `data:` URLs are ignored.
 * @attr {string} target - Link target (`_blank` adds `rel="noopener noreferrer"`).
 * @attr {boolean} interactive - Renders the avatar as a button that fires `war-click`.
 * @attr {boolean} disabled - Interactive avatars ignore clicks, leave the tab order and are marked `aria-disabled`.
 * @attr {boolean} selectable - Renders a toggle button; activating it toggles `selected`. Wins over `href`.
 * @attr {boolean} selected - Selected state, shown with a check overlay.
 * @attr {boolean} tooltip - Shows the name in a tooltip on hover or focus (not on touch). Empty names show none.
 * @attr {number} tooltip-delay - Milliseconds before the tooltip opens (0 to 5000, default 400).
 * @attr {string} accessible-label - Explicit accessible name; wins over `alt` and `name`.
 * @attr {string} description - Extra text appended to the description read by screen readers.
 * @attr {WarAvatarStatus} status - `online | away | busy | offline`; shown as a glyph and as text, never only as colour. Unknown values are ignored.
 * @attr {WarAvatarTextAlternative} text-alternative - `sr-only | visible | hidden`: where the text form of the image, initials and status is exposed.
 * @attr {boolean} decorative - Hide a static avatar from assistive technology (interactive avatars stay exposed).
 * @attr {string} tooltip-text - Details shown in the tooltip instead of the name; also opens on keyboard focus and is linked as a description.
 * @attr {boolean} show-on-focus - Show the tooltip on keyboard focus (default true, `show-on-focus="false"` turns it off).
 * @attr {WarAvatarAnnounceLevel} announce-level - `off | brief | verbose`: how much of a change is announced in the polite live region (default `brief`).
 * @attr {WarAvatarMotion} motion - `auto | reduce | full`: `auto` follows `prefers-reduced-motion`.
 * @attr {boolean} touch-targets - Enlarge the hit area of interactive avatars to 44 CSS pixels (default true, `touch-targets="false"` turns it off).
 * @attr {boolean} bordered - Draws a ring around the avatar. The ring never changes the layout size.
 * @attr {string} ring-color - Custom ring colour; invalid colours are ignored.
 * @attr {WarAvatarRing} ring - `solid | gradient`; `gradient` draws a story ring from design tokens. Unknown values are ignored.
 * @attr {boolean} seen - Marks a gradient ring as seen: it turns neutral and the accessible name says so.
 * @attr {WarAvatarPresence} status - `online | away | busy | offline`; a dot with a glyph and a spoken text. Unknown values are ignored.
 * @attr {WarAvatarCorner} status-position - `top-start | top-end | bottom-start | bottom-end` (default `bottom-end`); follows the writing direction.
 * @attr {string} badge - Count or short text overlaid on the top-end corner; `0` and empty values hide it.
 * @attr {number} badge-max - Highest count shown before `99+`-style capping (1 to 999, default 99).
 * @attr {WarAvatarInitialsCase} initials-case - `upper | lower | none`; invalid values fall back to `upper`.
 * @attr {number} elevation - Shadow strength from 0 to 2; invalid values fall back to 0.
 * @attr {string} overlay - Short glyph shown on hover and focus; always visible on touch devices. Suppressed by `disabled`.
 * @attr {WarAvatarRoleMark} mark - `verified | staff | crown`; a small mark on a bottom-start corner (top-start when the status uses it).
 * @attr {WarAvatarFit} fit - `cover | contain`; `contain` is the logo mode with a neutral background and padding.
 * @attr {WarAvatarPadding} padding - `none | xs | sm | md | lg` space around the picture; defaults to `sm` with `fit="contain"`.
 * @slot icon - Custom fallback icon, shown when there is neither image nor name.
 * @slot mark - Custom mark of a bot or system account, or a custom role mark.
 * @slot placeholder - Custom silhouette art of `placeholder="silhouette"`.
 * @slot overlay - Custom overlay content, for example an upload button.
 * @slot tooltip - Custom tooltip markup; the accessible name remains derived from the avatar label.
 * @slot empty - Custom fallback content used when no image or name is available.
 * @fires {CustomEvent<{src:string}>} war-load - The image loaded.
 * @fires {CustomEvent<{src:string,reason:string}>} war-error - The image could not be used.
 * @fires {CustomEvent<{kind:string}>} war-fallback - A fallback became visible (`initials | icon`).
 * @fires {CustomEvent<{state:string,previous:string}>} war-status-change - The load state changed.
 * @fires {CustomEvent<{source:'pointer'|'keyboard'}>} war-activate - Cancelable event when an interactive avatar is activated, before `war-click`.
 * @fires {CustomEvent<{key:string,action:string}>} war-key - A key of the key map was handled.
 * @fires {CustomEvent<WarAvatarClickDetail>} war-click - The avatar was clicked or activated by keyboard; cancel it to stop navigation and selection. Disabled avatars stay silent.
 * @fires {CustomEvent<WarAvatarSelectDetail>} war-select - A selectable avatar is about to toggle; cancel it to keep the state.
 * @fires {CustomEvent<WarAvatarCopyDetail>} war-copy - Identity copy succeeded or failed.
 * @fires {CustomEvent<WarAvatarPerformanceDetail>} war-perf - Opt-in render timing and budget result.
 * @csspart frame - Sized wrapper of the picture and the mark.
 * @csspart avatar - Alias of `frame` for styling the complete avatar.
 * @csspart mark - Mark of a bot or system account, or a role mark.
 * @csspart ring - Ring behind the avatar.
 * @csspart status - Status dot.
 * @csspart badge - Badge.
 * @csspart overlay - Overlay.
 * @csspart team - Collage of a team avatar.
 * @csspart tile - One tile of a team avatar.
 * @csspart text - Label and subtitle column.
 * @csspart label - Visible name.
 * @csspart subtitle - Secondary line.
 * @csspart base - Round or square frame; a link or a button when the avatar is interactive.
 * @csspart image - The picture.
 * @csspart placeholder - Loading placeholder.
 * @csspart initials - Initials text.
 * @csspart icon - Fallback icon wrapper.
 * @csspart check - The check overlay of a selected avatar.
 * @csspart tooltip - The tooltip bubble.
 * @csspart status - Status glyph.
 * @csspart description - Text alternative.
 * @cssprop --war-avatar-size - Width and height (set by `size`).
 * @cssprop --war-avatar-radius - Corner radius; circle by default (set by `shape`).
 * @cssprop --war-avatar-background - Fallback background.
 * @cssprop --war-avatar-foreground - Fallback text and icon colour.
 * @cssprop --war-avatar-font-size - Initials size.
 * @cssprop --war-avatar-font-family - Label and subtitle typeface.
 * @cssprop --war-avatar-font-weight - Label weight.
 * @cssprop --war-avatar-numeric - Numeric glyph style (defaults to tabular figures).
 * @cssprop --war-avatar-gap - Gap between row text lines.
 * @cssprop --war-avatar-pad - Default fit padding.
 * @cssprop --war-avatar-elevation-shadow - Elevation shadow.
 * @cssprop --war-avatar-background-light - Light theme fallback background override.
 * @cssprop --war-avatar-background-dark - Dark theme fallback background override.
 * @cssprop --war-avatar-foreground-light - Light theme foreground override.
 * @cssprop --war-avatar-foreground-dark - Dark theme foreground override.
 * @cssprop --war-touch-target-size - Minimum hit area of interactive avatars (default 2.75rem).
 * @cssprop --war-avatar-ring-width - Ring width (default twice the border width).
 */
export class WarAvatar extends WarElement {
  static development = false;

  /** Registers an isolated custom-element name for microfrontends. */
  static registerAs(
    tagName: string,
    registry: CustomElementRegistry = customElements,
  ): typeof WarAvatar {
    if (!/^[a-z][.0-9_a-z-]*-[.0-9_a-z-]*$/.test(tagName)) {
      throw new TypeError(`Invalid custom element name: ${tagName}`);
    }
    const existing = registry.get(tagName);
    if (existing) {
      if (!(existing.prototype instanceof WarAvatar)) {
        throw new DOMException(`Custom element already defined: ${tagName}`, 'NotSupportedError');
      }
      return existing as typeof WarAvatar;
    }
    class ScopedWarAvatar extends WarAvatar {}
    registry.define(tagName, ScopedWarAvatar);
    return ScopedWarAvatar;
  }
  /** Milliseconds a resolved URL stays cached. */
  static resolverTtl = RESOLVER_TTL_MS;

  /** Builds token CSS and reports the contrast of the supplied brand colour. */
  static createTheme(brand: WarAvatarBrand): WarAvatarBrandTheme {
    return createAvatarTheme(brand);
  }

  /** Exports every documented token as plain text. */
  static exportTokens(theme?: Pick<WarAvatarBrandTheme, 'tokens' | 'contrast'>): string {
    return exportAvatarTokens(theme);
  }

  /** Applies an external token sheet; nonce fallback is available for CSP. */
  static applyTokens = applyAvatarTokens;

  static readonly tokenDefaults = defaultAvatarTokens();

  /** Every key the avatar responds to, for help screens. */
  static readonly keymap: readonly WarAvatarKeyBinding[] = [
    { key: 'Enter', action: 'activate', description: 'Activate the avatar.' },
    { key: 'Space', action: 'activate', description: 'Activate the avatar.' },
    {
      key: 'Escape',
      action: 'dismiss',
      description: 'Dismiss the tooltip without moving focus.',
    },
  ];

  /** Keyboard path for every pointer action. */
  static readonly keyboardAlternatives: readonly WarAvatarKeyboardAlternative[] =
    [
      {
        pointer: 'click',
        keys: ['Enter', 'Space'],
        label: 'Activate the avatar',
      },
      {
        pointer: 'hover',
        keys: ['Tab'],
        label: 'Focus the avatar to show its details',
      },
    ];

  static override properties = {
    src: { reflect: true },
    alt: { reflect: true },
    name: { reflect: true },
    perf: { type: Boolean, reflect: true },
    renderBudget: { type: Number, attribute: 'render-budget', reflect: true },
    testId: { attribute: 'test-id', reflect: true },
    testClock: { attribute: false },
    locale: { reflect: true },
    calendar: { reflect: true },
    timeZone: { attribute: 'time-zone', reflect: true },
    numberingSystem: { attribute: 'numbering-system', reflect: true },
    numberFormat: { attribute: false },
    messages: { attribute: false },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale', reflect: true },
    writingMode: { attribute: 'writing-mode', reflect: true },
    lastSeen: { attribute: 'last-seen', reflect: true },
    copyValue: { attribute: 'copy-value', reflect: true },
    value: { reflect: true },
    initials: { reflect: true },
    fallbackIcon: { attribute: 'fallback-icon', reflect: true },
    placeholder: { reflect: true },
    placeholderDelay: { type: Number, attribute: 'placeholder-delay' },
    srcset: { reflect: true },
    sizes: { reflect: true },
    lazy: { type: Boolean, reflect: true },
    colorFromName: {
      type: Boolean,
      attribute: 'color-from-name',
      reflect: true,
    },
    palette: { attribute: false },
    theme: { reflect: true },
    density: { reflect: true },
    colorScale: { attribute: 'color-scale', reflect: true },
    fontScale: { attribute: 'font-scale', reflect: true },
    resolver: { attribute: false },
    identity: { reflect: true },
    focalPoint: { attribute: 'focal-point', reflect: true },
    crossOrigin: { attribute: 'cross-origin', reflect: true },
    referrerPolicy: { attribute: 'referrer-policy', reflect: true },
    label: { reflect: true },
    subtitle: { reflect: true },
    anonymous: { type: Boolean, reflect: true },
    anonymousLabel: { attribute: 'anonymous-label', reflect: true },
    kind: { reflect: true },
    kindLabel: { attribute: 'kind-label', reflect: true },
    initialsLocale: { attribute: 'initials-locale', reflect: true },
    index: { type: Number, reflect: true },
    nameRules: { attribute: false },
    members: { attribute: false },
    sprite: { attribute: false },
    size: { reflect: true },
    shape: { reflect: true },
    href: { reflect: true },
    target: { reflect: true },
    interactive: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    selectable: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
    tooltip: { type: Boolean, reflect: true },
    tooltipText: { attribute: 'tooltip-text', reflect: true },
    accessibleLabel: { attribute: 'accessible-label', reflect: true },
    description: { reflect: true },
    textAlternative: { attribute: 'text-alternative', reflect: true },
    decorative: { type: Boolean, reflect: true },
    showOnFocus: { attribute: 'show-on-focus', converter: defaultOn },
    announceLevel: { attribute: 'announce-level', reflect: true },
    motion: { reflect: true },
    touchTargets: { attribute: 'touch-targets', converter: defaultOn },
    bordered: { type: Boolean, reflect: true },
    ringColor: { attribute: 'ring-color', reflect: true },
    ring: { reflect: true },
    seen: { type: Boolean, reflect: true },
    status: { reflect: true },
    statusPosition: { attribute: 'status-position', reflect: true },
    badge: { reflect: true },
    badgeMax: { type: Number, attribute: 'badge-max', reflect: true },
    initialsCase: { attribute: 'initials-case', reflect: true },
    elevation: { type: Number, reflect: true },
    overlay: { reflect: true },
    mark: { reflect: true },
    fit: { reflect: true },
    padding: { reflect: true },
    tooltipDelay: {
      type: Number,
      attribute: 'tooltip-delay',
      reflect: true,
    },
    phase: { state: true },
    failedTiles: { state: true },
    resolvedSrc: { state: true },
    attempt: { state: true },
    placeholderShown: { state: true },
    tipOpen: { state: true },
    slottedMark: { state: true },
    slottedOverlay: { state: true },
    slottedTooltip: { state: true },
    slottedEmpty: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
        position: relative;
        vertical-align: middle;
        inline-size: var(--war-avatar-size, var(--war-control-block-size));
        block-size: var(--war-avatar-size, var(--war-control-block-size));
        flex: none;
        --war-avatar-fill: var(--war-color-border-subtle);
        --war-avatar-text: var(--war-color-on-surface);
        --war-avatar-stroke: var(--war-color-border);
        --war-avatar-gap: var(--war-space-sm);
        --war-avatar-pad: var(--war-space-sm);
        --war-avatar-font-family: var(--war-font-family);
        --war-avatar-font-size: 1em;
        --war-avatar-font-weight: var(--war-font-weight-medium, 500);
        --war-avatar-numeric: tabular-nums;
        color-scheme: light dark;
      }
      :host([theme='light']) {
        color-scheme: light;
        --war-avatar-background: var(--war-avatar-background-light, var(--war-color-border-subtle));
        --war-avatar-foreground: var(--war-avatar-foreground-light, var(--war-color-on-surface));
      }
      :host([theme='dark']) {
        color-scheme: dark;
        --war-avatar-background: var(--war-avatar-background-dark, var(--war-color-surface));
        --war-avatar-foreground: var(--war-avatar-foreground-dark, var(--war-color-on-surface));
      }
      :host-context([data-war-theme='dark']):not([theme='light']):not([theme='high-contrast']) {
        color-scheme: dark;
        --war-avatar-background: var(--war-avatar-background-dark, var(--war-color-surface));
        --war-avatar-foreground: var(--war-avatar-foreground-dark, var(--war-color-on-surface));
      }
      :host-context([data-war-theme='light']):not([theme='dark']):not([theme='high-contrast']) {
        color-scheme: light;
        --war-avatar-background: var(--war-avatar-background-light, var(--war-color-border-subtle));
        --war-avatar-foreground: var(--war-avatar-foreground-light, var(--war-color-on-surface));
      }
      :host([theme='high-contrast']),
      :host([data-war-theme='high-contrast']) {
        --war-avatar-ring-width: calc(var(--war-border-width) * 3);
        --war-focus-ring-width: calc(var(--war-focus-width) * 2);
        --war-avatar-stroke: var(--war-color-on-surface);
      }
      :host([density='compact']),
      :host([data-density='compact']) {
        --war-avatar-gap: var(--war-space-xs);
        --war-avatar-pad: var(--war-space-xs);
      }
      :host([density='spacious']),
      :host([data-density='spacious']) {
        --war-avatar-gap: var(--war-space-md);
        --war-avatar-pad: var(--war-space-md);
      }
      :host([font-scale='sm']) { --war-avatar-font-size: 0.875em; }
      :host([font-scale='lg']) { --war-avatar-font-size: 1.25em; }
      :host([data-state~='selected']) [part='base'] {
        outline: var(--war-avatar-ring-width, var(--war-border-width)) solid var(--war-color-focus-ring);
        outline-offset: 1px;
      }
      :host([data-state~='disabled']) { opacity: 0.62; }
      :host([theme='high-contrast']) [part='base'],
      :host([data-war-theme='high-contrast']) [part='base'] {
        border: var(--war-avatar-ring-width) solid var(--war-avatar-stroke);
      }
      @media (prefers-color-scheme: dark) {
        :host(:not([theme='light']):not([theme='high-contrast'])) {
          --war-avatar-background: var(--war-avatar-background-dark, var(--war-color-surface));
          --war-avatar-foreground: var(--war-avatar-foreground-dark, var(--war-color-on-surface));
        }
        :host-context([data-war-theme='light']):not([theme='dark']):not([theme='high-contrast']) {
          color-scheme: light;
          --war-avatar-background: var(--war-avatar-background-light, var(--war-color-border-subtle));
          --war-avatar-foreground: var(--war-avatar-foreground-light, var(--war-color-on-surface));
        }
      }
      :host([hidden]) {
        display: none;
      }
      :host([size='xs']) {
        --war-avatar-size: 1.5rem;
      }
      :host([size='sm']) {
        --war-avatar-size: 2rem;
      }
      :host([size='lg']) {
        --war-avatar-size: 3.5rem;
      }
      :host([size='xl']) {
        --war-avatar-size: 4.5rem;
      }
      :host([shape='rounded']) {
        --war-avatar-radius: var(--war-radius-md);
      }
      :host([shape='square']) {
        --war-avatar-radius: 0;
      }
      ${toneStyles('avatar')}
      :host(:hover),
      :host(:focus-within) {
        z-index: 1;
      }
      :host([data-row]) {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-sm);
        inline-size: auto;
        block-size: auto;
        max-inline-size: 100%;
        min-inline-size: 0;
      }
      :host([interactive]) {
        cursor: pointer;
      }
      .frame {
        position: relative;
        display: block;
        flex: none;
        inline-size: 100%;
        block-size: 100%;
      }
      [part='copy'] {
        position: absolute;
        inset-block-start: 0;
        inset-inline-start: 0;
        z-index: 3;
        inline-size: 40%;
        block-size: 40%;
        min-inline-size: 1.25rem;
        min-block-size: 1.25rem;
        padding: 0;
        border: var(--war-border-width) solid var(--war-color-border-subtle);
        border-radius: var(--war-radius-full);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font: inherit;
        cursor: pointer;
      }
      :host([data-row]) .frame {
        inline-size: var(--war-avatar-size, var(--war-control-block-size));
        block-size: var(--war-avatar-size, var(--war-control-block-size));
      }
      :host([kind='bot']) [part='base'] {
        border-radius: var(--war-avatar-radius, var(--war-radius-md));
      }
      [part='base'][data-sprite] {
        direction: ltr;
      }
      [part='mark'] {
        position: absolute;
        inset-inline-end: 0;
        inset-block-end: 0;
        display: grid;
        place-items: center;
        inline-size: 40%;
        block-size: 40%;
        border-radius: var(--war-radius-full);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        border: var(--war-border-width) solid var(--war-color-border-subtle);
      }
      [part='mark'] svg {
        inline-size: 75%;
        block-size: 75%;
        fill: currentColor;
      }
      [part='team'] {
        display: grid;
        grid-template-columns: 1fr 1fr;
        grid-template-rows: 1fr 1fr;
        gap: var(--war-border-width);
        inline-size: 100%;
        block-size: 100%;
      }
      [part='team'][data-count='1'] {
        grid-template-columns: 1fr;
        grid-template-rows: 1fr;
      }
      [part='team'][data-count='2'] {
        grid-template-rows: 1fr;
      }
      [part='team'][data-count='3'] [part='tile']:first-child {
        grid-row: span 2;
      }
      [part='tile'] {
        position: relative;
        display: grid;
        place-items: center;
        min-inline-size: 0;
        min-block-size: 0;
        overflow: hidden;
        background: var(--war-color-surface-variant);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-xs);
      }
      [part='tile'] img {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
      }
      [part='text'] {
        display: grid;
        min-inline-size: 0;
        gap: var(--war-avatar-gap, var(--war-space-xs));
      }
      [part='label'],
      [part='subtitle'] {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        unicode-bidi: plaintext;
      }
      :host([writing-mode^='vertical']) [part='text'] { line-height: 1.6; }
      [part='label'] {
        font-family: var(--war-avatar-font-family, var(--war-font-family));
        font-size: var(--war-avatar-font-size, 1em);
        font-weight: var(--war-avatar-font-weight, var(--war-font-weight-semibold));
        font-variant-numeric: var(--war-avatar-numeric, tabular-nums);
      }
      [part='subtitle'] {
        color: var(--war-color-on-surface-muted);
        font-size: calc(var(--war-avatar-font-size, 1em) * 0.875);
        font-variant-numeric: var(--war-avatar-numeric, tabular-nums);
      }
      [part='base'] {
        position: relative;
        display: grid;
        place-items: center;
        box-sizing: border-box;
        inline-size: 100%;
        block-size: 100%;
        margin: 0;
        padding: 0;
        overflow: hidden;
        border: var(--war-border-width) solid var(--war-avatar-stroke);
        border-radius: var(--war-avatar-radius, var(--war-radius-full));
        background: var(--war-avatar-background, var(--war-avatar-fill));
        color: var(--war-avatar-foreground, var(--war-avatar-text));
        font: inherit;
        font-size: var(
          --war-avatar-font-size,
          calc(var(--war-avatar-size, var(--war-control-block-size)) * 0.4)
        );
        font-weight: var(--war-font-weight-semibold);
        line-height: 1;
        text-decoration: none;
        user-select: none;
        transition:
          box-shadow 120ms ease,
          filter 120ms ease;
      }
      button[part='base'],
      a[part='base'] {
        cursor: pointer;
      }
      [part='base'][aria-disabled='true'] {
        cursor: not-allowed;
        opacity: 0.5;
      }
      @media (hover: hover) {
        button[part='base']:not([aria-disabled='true']):hover,
        a[part='base']:not([aria-disabled='true']):hover {
          filter: brightness(0.92);
        }
      }
      :host(:focus-within) [part='base']:focus-visible {
        outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
          var(--war-focus-ring-color, var(--war-color-focus-ring));
        outline-offset: var(--war-focus-ring-offset, 2px);
      }
      :host([selected]) [part='base'] {
        box-shadow: 0 0 0 2px var(--war-color-primary);
      }
      [part='image'] {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
        opacity: 0;
        transition: opacity var(--war-duration-slow) ease-out;
      }
      [part='image'][data-loaded] {
        opacity: 1;
      }
      [part='initials'] {
        text-transform: uppercase;
        letter-spacing: 0.02em;
      }
      [part='initials'][data-case='lower'] {
        text-transform: lowercase;
      }
      [part='initials'][data-case='none'] {
        text-transform: none;
      }
      [part='icon'] {
        display: grid;
        place-items: center;
        inline-size: 60%;
        block-size: 60%;
      }
      [part='icon'] svg {
        inline-size: 100%;
        block-size: 100%;
        fill: currentColor;
      }
      [part='placeholder'] {
        position: absolute;
        inset: 0;
        background: var(--war-avatar-fill);
        animation: war-avatar-pulse var(--war-duration-slow) ease-in-out
          infinite alternate;
      }
      [part='placeholder'][data-kind='blur'] {
        background: radial-gradient(
          circle at 30% 30%,
          var(--war-color-primary-container),
          var(--war-avatar-fill)
        );
        filter: blur(var(--war-space-xs));
        animation: none;
      }
      @keyframes war-avatar-pulse {
        from {
          opacity: 0.5;
        }
        to {
          opacity: 1;
        }
      }
      [part='check'] {
        position: absolute;
        inset-block-end: 0;
        inset-inline-end: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        inline-size: 40%;
        block-size: 40%;
        border-radius: var(--war-radius-full);
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
        font-size: calc(
          var(--war-avatar-size, var(--war-control-block-size)) * 0.26
        );
        line-height: 1;
        pointer-events: none;
      }
      [part='tooltip'] {
        position: absolute;
        inset-block-end: calc(100% + var(--war-space-xs));
        inset-inline-start: 50%;
        transform: translateX(-50%);
        z-index: 2;
        inline-size: max-content;
        max-inline-size: 16rem;
        padding-block: var(--war-space-xs);
        padding-inline: var(--war-space-sm);
        border-radius: var(--war-radius-md);
        background: var(--war-color-on-surface);
        color: var(--war-color-surface);
        font-size: var(--war-font-size-sm);
        font-weight: normal;
        line-height: var(--war-line-height-normal);
        overflow-wrap: anywhere;
        text-align: center;
        pointer-events: none;
      }
      :host(:dir(rtl)) [part='tooltip'] {
        transform: translateX(50%);
      }
      .frame[data-touch-target]::after {
        content: '';
        position: absolute;
        inset: min(
          0px,
          calc((100% - var(--war-touch-target-size, 2.75rem)) / 2)
        );
      }
      [part='status'] {
        position: absolute;
        inset-block-start: 0;
        inset-inline-end: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        inline-size: max(0.75rem, 35%);
        block-size: max(0.75rem, 35%);
        border: var(--war-border-width) solid var(--war-color-surface);
        border-radius: var(--war-radius-full);
        background: var(--war-color-neutral);
        color: var(--war-color-on-neutral);
        font-size: max(
          0.5rem,
          calc(var(--war-avatar-size, var(--war-control-block-size)) * 0.2)
        );
        line-height: 1;
        pointer-events: none;
      }
      [part='status'][data-status='online'] {
        background: var(--war-color-success);
        color: var(--war-color-on-success);
        animation: war-avatar-status-pulse 3s ease-in-out infinite;
      }
      [part='status'][data-status='away'] {
        background: var(--war-color-warning);
        color: var(--war-color-on-warning);
      }
      [part='status'][data-status='busy'] {
        background: var(--war-color-danger);
        color: var(--war-color-on-danger);
      }
      @keyframes war-avatar-status-pulse {
        0%,
        100% {
          opacity: 1;
      .frame {
        --war-avatar-gap: var(--war-space-2xs);
        --war-avatar-ring-w: var(
          --war-avatar-ring-width,
          calc(var(--war-border-width) * 2)
        );
        --war-avatar-dot: max(
          var(--war-indicator-size-xs),
          calc(var(--war-avatar-size, var(--war-control-block-size)) * 0.28)
        );
        --war-avatar-corner: calc(
          var(--war-avatar-size, var(--war-control-block-size)) * 0.02
        );
        border-radius: var(--war-avatar-radius, var(--war-radius-full));
        box-shadow: var(--war-avatar-elevation-shadow, none);
      }
      :host([shape='rounded']) .frame,
      :host([shape='square']) .frame {
        --war-avatar-corner: calc(
          var(--war-avatar-size, var(--war-control-block-size)) * -0.1
        );
      }
      .frame[data-elevation='1'] {
        --war-avatar-elevation-shadow: var(--war-elevation-sm);
      }
      .frame[data-elevation='2'] {
        --war-avatar-elevation-shadow: var(--war-elevation-md);
      }
      [part='ring'] {
        position: absolute;
        inset: calc((var(--war-avatar-gap) + var(--war-avatar-ring-w)) * -1);
        border-radius: calc(
          var(--war-avatar-radius, var(--war-radius-full)) +
            var(--war-avatar-gap) + var(--war-avatar-ring-w)
        );
        background: var(--war-avatar-ring-custom, var(--war-color-primary));
        pointer-events: none;
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
      }
      [part='ring'][data-ring='gradient'] {
        background: linear-gradient(
          135deg,
          var(--war-color-primary),
          var(--war-color-info),
          var(--war-color-success)
        );
      }
      [part='ring'][data-seen] {
        background: var(--war-color-border-subtle);
      }
      .frame[data-ring] [part='base'] {
        box-shadow: 0 0 0 var(--war-avatar-gap) var(--war-color-surface);
      }
      :host([selected]) .frame[data-ring] [part='base'] {
        box-shadow:
          0 0 0 var(--war-avatar-gap) var(--war-color-surface),
          0 0 0 calc(var(--war-avatar-gap) + 2px) var(--war-color-primary);
      }
      [part='base'][data-fit='contain'] {
        background: var(--war-avatar-background, var(--war-color-neutral-container));
      }
      [part='base'][data-padding='none'] {
        --war-avatar-pad: 0px;
      }
      [part='base'][data-padding='xs'] {
        --war-avatar-pad: var(--war-space-xs);
      }
      [part='base'][data-padding='sm'] {
        --war-avatar-pad: var(--war-space-sm);
      }
      [part='base'][data-padding='md'] {
        --war-avatar-pad: var(--war-space-md);
      }
      [part='base'][data-padding='lg'] {
        --war-avatar-pad: var(--war-space-lg);
      }
      [part='base'][data-padding] [part='image'] {
        inset: var(--war-avatar-pad);
        inline-size: calc(100% - 2 * var(--war-avatar-pad));
        block-size: calc(100% - 2 * var(--war-avatar-pad));
      }
      [part='base'][data-fit='contain'] [part='image'] {
        object-fit: contain;
      }
      .silhouette {
        inline-size: 100%;
        block-size: 100%;
        fill: currentColor;
      }
      [part='status'],
      [part='mark'][data-corner] {
        position: absolute;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: center;
        inline-size: var(--war-avatar-dot);
        block-size: var(--war-avatar-dot);
        box-sizing: border-box;
        border: var(--war-border-width) solid var(--war-color-surface);
        border-radius: var(--war-radius-full);
        font-size: calc(var(--war-avatar-dot) * 0.7);
        line-height: 1;
        pointer-events: none;
        overflow: hidden;
      }
      [part='status'][data-tone='success'],
      [part='mark'][data-tone='success'] {
        background: var(--war-color-success);
        color: var(--war-color-on-success);
      }
      [part='status'][data-tone='warning'],
      [part='mark'][data-tone='warning'] {
        background: var(--war-color-warning);
        color: var(--war-color-on-warning);
      }
      [part='status'][data-tone='danger'] {
        background: var(--war-color-danger);
        color: var(--war-color-on-danger);
      }
      [part='status'][data-tone='neutral'],
      [part='mark'][data-tone='neutral'] {
        background: var(--war-color-neutral);
        color: var(--war-color-on-neutral);
      }
      [part='mark'][data-tone='primary'] {
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
      }
      [data-corner^='top'] {
        inset-block-start: var(--war-avatar-corner);
        inset-block-end: auto;
      }
      [data-corner^='bottom'] {
        inset-block-end: var(--war-avatar-corner);
        inset-block-start: auto;
      }
      [data-corner$='start'] {
        inset-inline-start: var(--war-avatar-corner);
        inset-inline-end: auto;
      }
      [data-corner$='end'] {
        inset-inline-end: var(--war-avatar-corner);
        inset-inline-start: auto;
      }
      [part='badge'] {
        position: absolute;
        z-index: 3;
        inset-block-start: calc(var(--war-indicator-size-md) * -0.4);
        inset-inline-end: calc(var(--war-indicator-size-md) * -0.4);
        display: flex;
        align-items: center;
        justify-content: center;
        min-inline-size: var(--war-indicator-size-md);
        min-block-size: var(--war-indicator-size-md);
        padding-inline: var(--war-space-xs);
        border: var(--war-border-width) solid var(--war-color-surface);
        border-radius: var(--war-radius-full);
        background: var(--war-color-danger);
        color: var(--war-color-on-danger);
        font-family: var(--war-font-family);
        font-size: var(--war-font-size-xs);
        font-weight: var(--war-font-weight-semibold);
        font-variant-numeric: tabular-nums;
        line-height: 1;
        white-space: nowrap;
        pointer-events: none;
      }
      [part='overlay'] {
        position: absolute;
        inset: 0;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--war-avatar-radius, var(--war-radius-full));
        overflow: hidden;
        background: color-mix(
          in srgb,
          var(--war-color-on-surface) 60%,
          transparent
        );
        color: var(--war-color-surface);
        font-size: max(
          0.625rem,
          calc(var(--war-avatar-size, var(--war-control-block-size)) * 0.4)
        );
        opacity: 0;
        pointer-events: none;
        transition: opacity var(--war-duration-fast) var(--war-easing-standard);
      }
      [part='overlay'][hidden] {
        display: none;
      }
      [part='overlay'] ::slotted(*) {
        pointer-events: auto;
      }
      :host(:hover) [part='overlay'],
      :host(:focus-within) [part='overlay'] {
        opacity: 1;
      }
      @media (hover: none) {
        [part='overlay'] {
          opacity: 1;
        }
      }
      @media print {
        .frame {
          box-shadow: none;
        }
        [part='overlay'] {
          display: none;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='overlay'] {
          transition: none;
        }
      }
      @media (forced-colors: active) {
        [part='ring'] {
          background: CanvasText;
          forced-color-adjust: none;
        }
        [part='ring'][data-seen] {
          background: GrayText;
        }
        [part='status'],
        [part='mark'][data-corner],
        [part='badge'],
        [part='overlay'] {
          border-color: CanvasText;
          background: Canvas;
          color: CanvasText;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='image'] {
          transition: none;
        }
        50% {
          opacity: 0.7;
        }
      }
      [part='tooltip'][hidden] {
        display: none;
      }
      [part='description'] {
        font-size: var(--war-font-size-sm);
        overflow-wrap: anywhere;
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
      :host([motion='reduce']) *,
      :host([motion='reduce']) *::before,
      :host([motion='reduce']) *::after {
        transition: none !important;
        animation: none !important;
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) *,
        :host(:not([motion='full'])) *::before,
        :host(:not([motion='full'])) *::after {
          transition: none !important;
          animation: none !important;
        }
      }
      @media (forced-colors: active) {
        [part='base'] {
          border: var(--war-border-width) solid CanvasText;
        }
        :host([selected]) [part='base'] {
          box-shadow: none;
          outline: 2px solid Highlight;
        }
        [part='base'][aria-disabled='true'] {
          color: GrayText;
          border-color: GrayText;
        }
        [part='check'],
        [part='status'],
        [part='tooltip'] {
          background: Canvas;
          color: CanvasText;
          border: 1px solid CanvasText;
        }
      }
      @media (forced-colors: active) {
        :host([theme='high-contrast']) [part='base'],
        :host([data-war-theme='high-contrast']) [part='base'] {
          border: 2px solid CanvasText;
        }
      }
      @media print {
        [part='tooltip'] {
          display: none;
        }
      }
    `,
  ];

  declare src: string | undefined;
  declare alt: string | undefined;
  declare name: string | undefined;
  declare perf: boolean;
  declare renderBudget: number;
  declare testId: string | undefined;
  declare testClock: (() => number) | undefined;
  declare locale: string | undefined;
  declare calendar: string | undefined;
  declare timeZone: string | undefined;
  declare numberingSystem: string | undefined;
  declare numberFormat: Intl.NumberFormatOptions | undefined;
  declare messages: Readonly<Record<string, unknown>> | undefined;
  declare pseudoLocale: boolean;
  declare writingMode: string | undefined;
  declare lastSeen: string | undefined;
  declare copyValue: string | undefined;
  declare value: string | undefined;
  declare initials: string | undefined;
  declare fallbackIcon: string | undefined;
  declare placeholder: string;
  declare placeholderDelay: number;
  declare srcset: string | undefined;
  declare sizes: string | undefined;
  declare lazy: boolean;
  declare colorFromName: boolean;
  declare palette: readonly string[] | undefined;
  declare theme: WarAvatarTheme;
  declare density: WarAvatarDensity | undefined;
  declare colorScale: WarAvatarColorScale;
  declare fontScale: WarAvatarFontScale;
  declare resolver: WarAvatarResolver | undefined;
  declare identity: string | undefined;
  declare focalPoint: string | undefined;
  declare crossOrigin: string | undefined;
  declare referrerPolicy: string | undefined;
  declare label: string | undefined;
  declare subtitle: string | undefined;
  declare anonymous: boolean;
  declare anonymousLabel: string | undefined;
  declare kind: string | undefined;
  declare kindLabel: string | undefined;
  declare initialsLocale: string | undefined;
  declare index: number | undefined;
  declare nameRules: WarAvatarNameRules | undefined;
  declare members: readonly WarAvatarMember[] | undefined;
  declare sprite: WarAvatarSprite | undefined;
  declare size: string | number;
  declare shape: WarAvatarShape;
  declare href: string | undefined;
  declare target: string | undefined;
  declare interactive: boolean;
  declare disabled: boolean;
  declare selectable: boolean;
  declare selected: boolean;
  declare tooltip: boolean;
  declare tooltipDelay: number;
  declare tooltipText: string | undefined;
  declare accessibleLabel: string | undefined;
  declare description: string | undefined;
  declare textAlternative: WarAvatarTextAlternative;
  declare decorative: boolean;
  declare showOnFocus: boolean;
  declare announceLevel: WarAvatarAnnounceLevel;
  declare motion: WarAvatarMotion;
  declare touchTargets: boolean;
  declare bordered: boolean;
  declare ringColor: string | undefined;
  declare ring: WarAvatarRing | undefined;
  declare seen: boolean;
  declare status: WarAvatarPresence | undefined;
  declare statusPosition: WarAvatarCorner;
  declare badge: string | number | undefined;
  declare badgeMax: number;
  declare initialsCase: WarAvatarInitialsCase;
  declare elevation: number;
  declare overlay: string | undefined;
  declare mark: WarAvatarRoleMark | undefined;
  declare fit: WarAvatarFit;
  declare padding: WarAvatarPadding | undefined;
  declare private slottedMark: boolean;
  declare private slottedOverlay: boolean;
  declare private slottedTooltip: boolean;
  declare private slottedEmpty: boolean;
  declare private phase: WarAvatarState;
  declare private resolvedSrc: string | undefined;
  declare private attempt: number;
  declare private placeholderShown: boolean;
  declare private failedTiles: ReadonlySet<number>;
  declare private tipOpen: boolean;

  private customSized = false;
  private tiles: TeamTile[] = [];
  private activeSprite: ResolvedSprite | undefined;
  private lastStatus: WarAvatarState = 'idle';
  private token = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private pending: Array<[string, unknown]> = [];
  private lastFallback: WarAvatarFallbackKind | undefined;
  private warned = false;
  private timerDirty = false;
  private readonly handledClicks = new WeakSet<Event>();
  private internals: ElementInternals | undefined;
  private themeApplied = false;
  private densityApplied = false;
  private readonly tipId = `war-avatar-tip-${++avatarId}`;
  private readonly descId = `war-avatar-desc-${avatarId}`;
  private readonly keysId = `war-avatar-keys-${avatarId}`;
  private tipTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly live = new LiveRegionController(this, { debounce: 0 });
  private readonly avatarMessages = new Messages();
  private readonly i18n = new LocalizeController(this, this.avatarMessages);
  private lastLocale = '';
  private announced: Snapshot | undefined;
  private described: Snapshot | undefined;
  private groupTimer: ReturnType<typeof setTimeout> | undefined;
  private hovered = false;
  private focused = false;
  private renderCount = 0;
  private renderStartedAt = 0;

  constructor() {
    super();
    this.perf = false;
    this.renderBudget = 16.7;
    this.placeholder = 'skeleton';
    this.placeholderDelay = 100;
    this.lazy = false;
    this.colorFromName = false;
    this.theme = 'auto';
    this.colorScale = 'accessible';
    this.fontScale = 'md';
    this.size = 'md';
    this.shape = 'circle';
    this.interactive = false;
    this.disabled = false;
    this.selectable = false;
    this.selected = false;
    this.tooltip = false;
    this.tooltipDelay = DEFAULT_TOOLTIP_DELAY;
    this.phase = 'idle';
    this.attempt = 0;
    this.placeholderShown = false;
    this.anonymous = false;
    this.failedTiles = new Set();
    this.tipOpen = false;
    this.textAlternative = 'sr-only';
    this.decorative = false;
    this.showOnFocus = true;
    this.announceLevel = 'brief';
    this.motion = 'auto';
    this.touchTargets = true;
    this.bordered = false;
    this.seen = false;
    this.statusPosition = 'bottom-end';
    this.badgeMax = DEFAULT_BADGE_MAX;
    this.initialsCase = 'upper';
    this.elevation = 0;
    this.fit = 'cover';
    this.slottedMark = false;
    this.slottedOverlay = false;
    this.slottedTooltip = false;
    this.slottedEmpty = false;
    this.addEventListener('click', this.handleClick);
    try { this.internals = this.attachInternals(); } catch { this.internals = undefined; }
  }

  /** Changes the locale without resetting avatar state. */
  setLocale(locale: string): void {
    this.locale = resolveLocale(locale);
    this.lang = this.locale;
    this.requestUpdate();
  }

  /** Registers custom message templates for the selected locale. */
  setMessages(messages: Readonly<Record<string, unknown>>, locale = this.locale || this.i18n.locale): Record<string, string[]> {
    const rejected = this.avatarMessages.register(locale, messages);
    this.messages = messages;
    this.requestUpdate();
    return rejected;
  }

  formatMessage(key: string, values: Record<string, string | number> = {}): string {
    const value = this.avatarMessages.format(key, this.locale || this.i18n.locale, values);
    return this.pseudoLocale ? pseudoLocalize(value) : value;
  }

  formatNumber(value: number, options: Intl.NumberFormatOptions = {}): string {
    return formatLocaleNumber(value, this.locale || this.i18n.locale, { ...this.numberFormat, ...options }, this.numberingSystem);
  }

  formatDate(value: string | number | Date, options: Intl.DateTimeFormatOptions = {}): string {
    return formatLocaleDate(value, this.locale || this.i18n.locale, { calendar: this.calendar, timeZone: this.timeZone, ...options });
  }

  sortLabels(values: readonly string[]): string[] { return sortLocaleLabels(values, this.locale || this.i18n.locale); }
  abbreviateLabel(value: string, maximum = 24): string { return abbreviateLocaleLabel(value, maximum, this.locale || this.i18n.locale); }
  get resolvedTextDirection(): 'ltr' | 'rtl' { return textDirection(`${this.label ?? ''} ${this.subtitle ?? ''}`) ?? this.i18n.direction; }

  /** Current load state. */
  get state(): WarAvatarState {
    return this.phase;
  }

  /** Current presentation states in a stable documented order. */
  get states(): readonly WarAvatarStateName[] {
    const empty = !this.src?.trim() && !this.srcset?.trim() && !this.cleanName && !this.initials?.trim() && !this.members?.length;
    const active: Record<WarAvatarStateName, boolean> = {
      hovered: this.hovered,
      focused: this.focused,
      selected: this.selected,
      disabled: this.disabled,
      loading: this.phase === 'loading',
      error: this.phase === 'error',
      empty,
    };
    return AVATAR_STATES.filter((name) => active[name]);
  }

  /** Theme selected by the property, nearest themed region, or system preference. */
  get resolvedTheme(): 'light' | 'dark' | 'high-contrast' {
    if (this.theme !== 'auto') return this.theme;
    let node: Node | null = this.parentNode;
    while (node) {
      const element = node instanceof Element ? node : undefined;
      const theme = element?.getAttribute('data-war-theme');
      if (theme === 'light' || theme === 'dark' || theme === 'high-contrast')
        return theme;
      node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
    }
    return this.ownerDocument.defaultView?.matchMedia?.('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  /** True while the image loads. */
  get loading(): boolean {
    return this.phase === 'loading';
  }

  /** The identifier used in events: `value`, or the name when no value is set. */
  get resolvedValue(): string {
    return this.value || this.cleanName;
  }

  private get cleanName(): string {
    return typeof this.name === 'string' ? this.name.trim() : '';
  }

  private get safeHref(): string | undefined {
    return safeUrl(this.href, this.ownerDocument);
  }

  private get interaction(): 'button' | 'link' | 'static' {
    if (this.selectable) return 'button';
    if (this.safeHref) return 'link';
    return this.interactive ? 'button' : 'static';
  }

  /** True when motion is reduced, by the attribute or by the system preference. */
  get reducedMotion(): boolean {
    if (this.motion === 'reduce') return true;
    if (this.motion === 'full') return false;
    return (
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches ?? false
    );
  }

  /** Computed accessible name: `accessible-label`, then `alt`, then `name`. */
  get computedName(): string {
    return this.accessibleName;
  }

  /** What is drawn: the image, the initials or a placeholder. */
  get display(): Display {
    if (this.tiles.length && !this.anonymous) return 'image';
    const kind = this.fallbackKind();
    return kind === 'initials'
      ? 'initials'
      : kind === 'icon'
        ? 'placeholder'
        : 'image';
  }

  /** Help text listing every key, for help screens. */
  get keymapHelp(): string {
    return WarAvatar.keymap
      .map(({ key, description }) => `${key}: ${description}`)
      .join(' ');
  }

  /** Keyboard path for every pointer action. */
  get keyboardAlternatives(): readonly WarAvatarKeyboardAlternative[] {
    return WarAvatar.keyboardAlternatives;
  }

  /** Summary of the image, initials and status as one readable text. */
  describe(): string {
    const snapshot = this.snapshot();
    const parts: string[] = [
      snapshot.display === 'image'
        ? 'Showing the image.'
        : snapshot.display === 'initials'
          ? `Showing initials ${snapshot.initials}.`
          : 'No image or initials.',
    ];
    if (snapshot.status)
      parts.push(`Status: ${STATUSES[snapshot.status].text}.`);
    if (snapshot.selected) parts.push('Selected.');
    const extra = this.description?.trim();
    if (extra) parts.push(extra);
    return parts.join(' ');
  }

  /** What changed since the last call to `describeChanges()` (or since the first render). */
  get changeSummary(): string {
    return summarize(
      this.described ? changesBetween(this.described, this.snapshot()) : [],
    );
  }

  /** Returns the change summary, announces it politely and starts a new baseline. */
  describeChanges(): string {
    const summary = this.changeSummary;
    this.described = this.snapshot();
    if (this.announceLevel !== 'off') this.live.announce(summary);
    return summary;
  }

  /** Sends a message through the polite live region (ignored when `announce-level` is `off`). */
  announce(message: string): void {
    if (this.announceLevel === 'off' || !message) return;
    this.live.announce(message);
  }

  /** Focuses the control; avatars that cannot take focus ignore the call. */
  override focus(options?: FocusOptions): void {
    const base = this.renderRoot?.querySelector<HTMLElement>('[part=base]');
    if (!base) return;
    if (
      base.matches('a[href], button') ||
      (base.hasAttribute('tabindex') && base.tabIndex >= 0)
    )
      base.focus(options);
  }

  /** Copies the configured identity value and announces success or failure. */
  async copyIdentity(): Promise<boolean> {
    const value = (this.copyValue ?? this.resolvedValue).trim();
    let copied = false;
    try {
      const clipboard = this.ownerDocument.defaultView?.navigator.clipboard;
      if (!value || !clipboard?.writeText) throw new Error('Clipboard unavailable');
      await clipboard.writeText(value);
      copied = true;
    } catch {
      copied = false;
    }
    this.emit('copy', { value, copied });
    this.announce(this.i18n.message(copied ? 'avatarIdentityCopied' : 'avatarIdentityCopyFailed'));
    return copied;
  }

  /** Exports a canvas rendering of the avatar at the requested pixel size. */
  async toImage(size = 96): Promise<Blob> {
    const dimension = clamp(Number(size), 16, 1024, 96);
    const canvas = this.ownerDocument.createElement('canvas');
    canvas.width = dimension;
    canvas.height = dimension;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas rendering is unavailable');
    const frame = this.shadowRoot?.querySelector<HTMLElement>('[part~="frame"]');
    const face = this.shadowRoot?.querySelector<HTMLElement>('[part~="base"]');
    const computed = this.ownerDocument.defaultView?.getComputedStyle(face ?? frame ?? this);
    if (this.shape === 'circle') {
      context.beginPath();
      context.arc(dimension / 2, dimension / 2, dimension / 2, 0, Math.PI * 2);
      context.clip();
    } else if (this.shape === 'rounded' && typeof context.roundRect === 'function') {
      context.beginPath();
      context.roundRect(0, 0, dimension, dimension, dimension * 0.18);
      context.clip();
    }
    const image = this.shadowRoot?.querySelector<HTMLImageElement>('[part~="image"]');
    if (image?.complete && image.naturalWidth > 0) {
      context.drawImage(image, 0, 0, dimension, dimension);
    } else {
      const initials = this.shadowRoot?.querySelector<HTMLElement>('[part~="initials"]')?.textContent?.trim();
      context.fillStyle = computed?.backgroundColor || 'Canvas';
      context.fillRect(0, 0, dimension, dimension);
      if (initials) {
        context.fillStyle = computed?.color || 'CanvasText';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.font = `600 ${Math.round(dimension * 0.38)}px sans-serif`;
        context.fillText(initials, dimension / 2, dimension / 2);
      }
    }
    if (this.ring) {
      context.beginPath();
      context.arc(dimension / 2, dimension / 2, dimension / 2 - 1, 0, Math.PI * 2);
      context.strokeStyle = computed?.borderTopColor || 'currentColor';
      context.lineWidth = Math.max(1, dimension * 0.04);
      context.stroke();
    }
    return await new Promise<Blob>((resolve, reject) => {
      try {
        canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Avatar image export failed')));
      } catch (error) {
        reject(error instanceof Error ? error : new Error('Avatar image export failed'));
      }
    });
  }

  private snapshot(): Snapshot {
    return {
      name: this.baseName,
      display: this.display,
      initials: this.initialsText(),
      status: this.status,
      selected: this.selected,
    };
  }

  private readonly handleCopyButtonClick = (event: Event): void => {
    event.stopPropagation();
    void this.copyIdentity();
  };

  private get tipText(): string {
    const base = this.tooltipText?.trim() || (this.tooltip ? this.cleanName : '');
    const lastSeen = this.formatLastSeen();
    return [base, lastSeen && this.i18n.message('avatarLastSeen', { time: lastSeen })].filter(Boolean).join(' · ');
  }

  /** Formats lastSeen with locale-aware relative time; accepts an explicit clock for deterministic tests. */
  formatLastSeen(now = Date.now()): string {
    const timestamp = Date.parse(this.lastSeen ?? '');
    if (!Number.isFinite(timestamp)) return '';
    const seconds = (timestamp - now) / 1000;
    const units: Array<[number, Intl.RelativeTimeFormatUnit]> = [
      [31_536_000, 'year'], [2_592_000, 'month'], [86_400, 'day'],
      [3_600, 'hour'], [60, 'minute'],
    ];
    const match = units.find(([size]) => Math.abs(seconds) >= size);
    const threshold = match?.[0] ?? 1;
    const unit: Intl.RelativeTimeFormatUnit = match?.[1] ?? 'second';
    const locale = this.lang || this.i18n.locale || 'en';
    try {
      return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(Math.round(seconds / threshold), unit);
    } catch {
      return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(Math.round(seconds / threshold), unit);
    }
  }

  /** A static avatar with a tooltip must be reachable by keyboard. */
  private get focusableStatic(): boolean {
    return (
      this.interaction === 'static' &&
      !this.decorative &&
      !this.rowMode &&
      !this.hostRoleExternal &&
      this.tipText !== ''
    );
  }

  private queueAnnouncement(): void {
    if (this.announceLevel === 'off') return;
    if (this.groupTimer !== undefined) clearTimeout(this.groupTimer);
    this.groupTimer = setTimeout(() => {
      this.groupTimer = undefined;
      const previous = this.announced;
      const current = this.snapshot();
      this.announced = current;
      if (!previous) return;
      const changes = changesBetween(previous, current);
      if (!changes.length || this.announceLevel === 'off') return;
      const summary = summarize(changes);
      this.live.announce(
        this.announceLevel === 'verbose'
          ? `${summary} ${this.describe()}`
          : summary,
      );
    }, GROUP_MS);
  }

  /**
   * Reloads the picture: clears the failure and resolver caches and starts
   * again. Safe at any time, also before the element is connected.
   */
  refresh(): void {
    const key = this.sourceKey();
    if (key) clearFailure(key);
    if (typeof this.resolver === 'function' && this.identity) {
      clearResolved(this.resolver, this.identity);
    }
    this.failedTiles = new Set();
    this.attempt += 1;
  }

  /** Retries a failed image (or resolver call), bypassing the failure cache. Same as {@link refresh}. */
  retry(): void {
    this.refresh();
  }

  /** Raises queued events; a throwing listener never blocks the others. */
  private flush(): void {
    const events = this.pending;
    this.pending = [];
    for (const [type, detail] of events) {
      try {
        this.emit(type, detail);
      } catch (error) {
        if (WarAvatar.development || isDevMode()) {
          devWarn(
            'war-avatar',
            `a war-${type} listener threw: ${String(error)}`,
            true,
          );
        }
      }
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('pointerenter', this.handlePointerEnter);
    this.addEventListener('pointerleave', this.handlePointerLeave);
    this.addEventListener('focusin', this.handleFocusIn);
    this.addEventListener('focusout', this.handleFocusOut);
    this.addEventListener('keydown', this.handleKeydown);
    this.disposables.add(() => {
      this.stopTimer();
      this.removeEventListener('pointerenter', this.handlePointerEnter);
      this.removeEventListener('pointerleave', this.handlePointerLeave);
      this.removeEventListener('focusin', this.handleFocusIn);
      this.removeEventListener('focusout', this.handleFocusOut);
      this.removeEventListener('keydown', this.handleKeydown);
      clearTimeout(this.tipTimer);
      if (this.groupTimer !== undefined) clearTimeout(this.groupTimer);
      this.groupTimer = undefined;
    });
  }

  private stopTimer(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  }

  private sourceKey(): string | undefined {
    return (
      this.src?.trim() || this.resolvedSrc || this.srcset?.trim() || undefined
    );
  }

  private fail(src: string, reason: WarAvatarErrorReason): void {
    this.phase = 'error';
    this.pending.push([
      'error',
      { src, reason } satisfies WarAvatarErrorDetail,
    ]);
  }

  /** Decides the state for the current inputs. Runs before render so no frame shows a wrong layer. */
  private begin(): void {
    this.token += 1;
    const token = this.token;
    this.resolvedSrc = undefined;
    this.activeSprite = undefined;
    this.placeholderShown = false;
    this.timerDirty = true;
    if (this.anonymous || this.tiles.length) {
      this.phase = 'idle';
      return;
    }
    const direct = this.src?.trim();
    const set = this.srcset?.trim();
    if (direct || set) {
      this.useSource(direct, set);
      return;
    }
    if (this.sprite !== undefined && this.sprite !== null) {
      const tile = resolveSprite(this.sprite, this.index);
      if (!tile) {
        const raw = (this.sprite as Partial<WarAvatarSprite>).src;
        this.fail(typeof raw === 'string' ? raw : '', 'sprite');
        return;
      }
      this.activeSprite = tile;
      this.resolvedSrc = tile.src;
      this.useSource(tile.src, undefined);
      return;
    }
    const identity = this.identity?.trim();
    if (this.resolver && identity) {
      this.phase = 'loading';
      const resolver = this.resolver;
      void resolveCached(resolver, identity, {
        ttl: WarAvatar.resolverTtl,
      }).then(
        (url) => {
          if (token !== this.token) return;
          if (!url) {
            this.phase = 'idle';
            return;
          }
          this.resolvedSrc = url;
          this.useSource(url, undefined);
        },
        () => {
          if (token !== this.token) return;
          this.fail(identity, 'resolver');
        },
      );
      return;
    }
    this.phase = 'idle';
  }

  private useSource(src: string | undefined, srcset: string | undefined): void {
    const key = src || srcset || '';
    if ((src && !isSafeImageSource(src)) || (srcset && !isSafeSrcset(srcset))) {
      this.fail(key, 'invalid-src');
      return;
    }
    if (hasRecentFailure(key)) {
      this.fail(key, 'cached');
      return;
    }
    this.phase = 'loading';
  }

  protected override willUpdate(changed: PropertyValues): void {
    this.renderStartedAt = this.now();
    if (changed.has('theme')) this.theme = enumOr(this.theme, AVATAR_THEMES, 'auto');
    if (changed.has('density') && this.density !== undefined)
      this.density = enumOr(this.density, AVATAR_DENSITIES, undefined);
    if (changed.has('colorScale'))
      this.colorScale = enumOr(this.colorScale, AVATAR_COLOR_SCALES, 'accessible');
    if (changed.has('fontScale'))
      this.fontScale = enumOr(this.fontScale, ['sm', 'md', 'lg'] as const, 'md');
    if (changed.has('members') || !this.hasUpdated) {
      this.tiles = teamTiles(this.members);
      this.failedTiles = new Set();
    }
    if (changed.has('size')) {
      const keyword = enumOr(this.size, AVATAR_SIZES, undefined);
      const custom = keyword ? undefined : parseCustomSize(this.size);
      if (keyword) this.size = keyword;
      else if (custom === undefined) this.size = 'md';
      if (custom !== undefined) {
        this.style.setProperty('--war-avatar-size', `${custom}px`);
        this.customSized = true;
      } else if (this.customSized) {
        this.style.removeProperty('--war-avatar-size');
        this.customSized = false;
      }
    }
    if (changed.has('ring') && this.ring !== undefined)
      this.ring = enumOr(this.ring, AVATAR_RINGS, undefined);
    if (changed.has('status') && this.status !== undefined) {
      const status = enumOr(this.status, PRESENCE_NAMES, undefined);
      if (status === undefined)
        devWarn(
          'war-avatar',
          `unknown status "${String(this.status)}" ignored.`,
          WarAvatar.development || isDevMode(),
        );
      this.status = status;
    }
    if (changed.has('statusPosition'))
      this.statusPosition = enumOr(
        this.statusPosition,
        AVATAR_CORNERS,
        'bottom-end',
      );
    if (changed.has('initialsCase'))
      this.initialsCase = enumOr(this.initialsCase, AVATAR_CASES, 'upper');
    if (changed.has('elevation'))
      this.elevation = Math.round(
        clamp(Number(this.elevation), 0, MAX_ELEVATION, 0),
      );
    if (changed.has('badgeMax'))
      this.badgeMax = Math.round(
        clamp(Number(this.badgeMax), 1, MAX_BADGE_MAX, DEFAULT_BADGE_MAX),
      );
    if (changed.has('fit')) this.fit = enumOr(this.fit, AVATAR_FITS, 'cover');
    if (changed.has('padding') && this.padding !== undefined)
      this.padding = enumOr(this.padding, AVATAR_PADDINGS, undefined);
    if (changed.has('mark') && this.mark !== undefined)
      this.mark = enumOr(this.mark, ROLE_MARK_NAMES, undefined);
    if (changed.has('shape'))
      this.shape = enumOr(this.shape, AVATAR_SHAPES, 'circle');
    if (changed.has('tooltipDelay'))
      this.tooltipDelay = clamp(
        this.tooltipDelay,
        0,
        MAX_TOOLTIP_DELAY,
        DEFAULT_TOOLTIP_DELAY,
      );
    if (changed.has('selected')) this.selected = Boolean(this.selected);
    if (changed.has('status') && this.status !== undefined)
      this.status = enumOr(this.status, STATUS_NAMES, undefined);
    if (changed.has('textAlternative'))
      this.textAlternative = enumOr(
        this.textAlternative,
        TEXT_ALTERNATIVES,
        'sr-only',
      );
    if (changed.has('announceLevel'))
      this.announceLevel = enumOr(this.announceLevel, ANNOUNCE_LEVELS, 'brief');
    if (changed.has('motion'))
      this.motion = enumOr(this.motion, MOTIONS, 'auto');
    const hard =
      changed.has('src') ||
      changed.has('srcset') ||
      changed.has('identity') ||
      changed.has('resolver') ||
      changed.has('attempt') ||
      changed.has('sprite') ||
      changed.has('anonymous') ||
      changed.has('members') ||
      !this.hasUpdated;
    if (hard || (changed.has('index') && !this.moveSprite())) this.begin();
    const label = this.accessibleName;
    const row = this.rowMode;
    this.toggleAttribute('data-row', row);
    this.removeAttribute('aria-description');
    if (this.hostRoleExternal) {
      // A parent (for example a group) owns the host role; the inner frame
      // carries the image role and the name instead.
    } else if (this.focusableStatic) {
      // The focusable inner element carries the role, the name and the description.
      this.removeAttribute('role');
      this.removeAttribute('aria-label');
      this.removeAttribute('aria-hidden');
    } else if (this.decorative && this.interaction === 'static') {
      this.removeAttribute('role');
      this.removeAttribute('aria-label');
      this.setAttribute('aria-hidden', 'true');
    } else if (this.interaction !== 'static') {
      // Links and buttons carry their own role and name on the inner element.
      this.removeAttribute('role');
      this.removeAttribute('aria-label');
      this.removeAttribute('aria-hidden');
    } else if (row) {
      this.removeAttribute('role');
      this.removeAttribute('aria-label');
      this.removeAttribute('aria-hidden');
    } else if (label) {
      this.setAttribute('role', 'img');
      this.setAttribute('aria-label', label);
      this.removeAttribute('aria-hidden');
      if (this.textAlternative !== 'hidden')
        this.setAttribute('aria-description', this.describe());
    } else {
      this.removeAttribute('role');
      this.removeAttribute('aria-label');
      this.setAttribute('aria-hidden', 'true');
    }
  }

  /** Moves to another tile of the already loaded sheet without reloading it. */
  private moveSprite(): boolean {
    if (
      this.phase !== 'loaded' ||
      !this.activeSprite ||
      this.src?.trim() ||
      this.srcset?.trim()
    ) {
      return false;
    }
    const tile = resolveSprite(this.sprite, this.index);
    if (!tile || tile.src !== this.activeSprite.src) return false;
    this.activeSprite = tile;
    return true;
  }

  /** True when a label or subtitle is shown beside the avatar. */
  private get rowMode(): boolean {
    return Boolean(this.label?.trim() || this.subtitle?.trim());
  }

  protected override updated(changed: PropertyValues): void {
    this.syncTheme();
    this.renderCount += 1;
    if (this.testId) this.setAttribute('data-testid', this.testId);
    else this.removeAttribute('data-testid');
    if (this.perf) {
      const duration = Math.max(0, this.now() - this.renderStartedAt);
      const budget = clamp(Number(this.renderBudget), 0.1, 1000, 16.7);
      this.emit('perf', { duration, budget, withinBudget: duration <= budget, renderCount: this.renderCount });
    }
    if (changed.has('locale') || changed.has('lang')) {
      this.i18n.refresh();
      const locale = this.locale || this.i18n.locale;
      if (locale !== this.lastLocale) {
        const previous = this.lastLocale;
        this.lastLocale = locale;
        this.emit('locale-change', { locale, previous });
        this.announce(this.formatMessage('avatarLocaleChanged', { language: locale }));
      }
    }
    if (
      changed.has('phase') ||
      changed.has('placeholderDelay') ||
      this.timerDirty
    ) {
      this.timerDirty = false;
      this.stopTimer();
      this.placeholderShown = false;
      if (this.phase === 'loading') {
        const delay = clamp(this.placeholderDelay, 0, MAX_PLACEHOLDER_DELAY, 0);
        if (delay === 0) this.placeholderShown = true;
        else {
          this.timer = setTimeout(() => {
            this.timer = undefined;
            this.placeholderShown = true;
          }, delay);
        }
      }
      this.toggleAttribute('loading', this.phase === 'loading');
      this.setAttribute('data-state', this.phase);
    }
    const kind = this.fallbackKind();
    if (kind !== this.lastFallback) {
      this.lastFallback = kind;
      if (kind) this.pending.push(['fallback', { kind }]);
    }
    this.syncStates();
    if (this.phase !== this.lastStatus) {
      this.pending.push([
        'status-change',
        {
          state: this.phase,
          previous: this.lastStatus,
        } satisfies WarAvatarStatusChangeDetail,
      ]);
      this.lastStatus = this.phase;
    }
    this.flush();
    if (
      !this.warned &&
      (this.src || this.srcset) &&
      !this.accessibleName &&
      !this.rowMode &&
      (WarAvatar.development || isDevMode())
    ) {
      this.warned = true;
      devWarn(
        'war-avatar',
        'has an image but no alt or name; it is treated as decorative.',
        true,
      );
    }
    if (
      (changed.has('interactive') ||
        changed.has('selectable') ||
        changed.has('href')) &&
      this.interaction !== 'static' &&
      !this.accessibleName
    ) {
      devWarn(
        'war-avatar',
        'an interactive avatar needs a name as its accessible name.',
        WarAvatar.development || isDevMode(),
      );
    }
    if (!this.tipText) this.closeTip();
    const current = this.snapshot();
    this.described ??= current;
    if (!this.announced) this.announced = current;
    else if (changesBetween(this.announced, current).length)
      this.queueAnnouncement();
  }

  private now(): number {
    return this.testClock?.() ?? this.ownerDocument.defaultView?.performance.now() ?? 0;
  }

  /** Reflects local theme, density and states without writing global styles. */
  private syncTheme(): void {
    if (this.theme !== 'auto') {
      this.setAttribute('data-war-theme', this.theme);
      this.themeApplied = true;
    } else if (this.themeApplied) {
      this.removeAttribute('data-war-theme');
      this.themeApplied = false;
    }
    const density = this.density ?? this.inheritedDensity();
    if (density) {
      this.setAttribute('data-density', density);
      this.densityApplied = true;
    } else if (this.densityApplied) {
      this.removeAttribute('data-density');
      this.densityApplied = false;
    }
  }

  private inheritedDensity(): WarAvatarDensity | undefined {
    let node: Node | null = this.parentNode;
    while (node) {
      const element = node instanceof Element ? node : undefined;
      const value = element?.getAttribute('data-war-density');
      if (value && (AVATAR_DENSITIES as readonly string[]).includes(value))
        return value as WarAvatarDensity;
      node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
    }
    return undefined;
  }

  private syncStates(): void {
    const active = this.states;
    if (active.length) this.setAttribute('data-state', active.join(' '));
    else this.removeAttribute('data-state');
    const states = this.internals?.states;
    if (!states) return;
    for (const name of AVATAR_STATES) {
      try {
        if (active.includes(name)) states.add(name);
        else states.delete(name);
      } catch {
        // Browsers without CustomStateSet still receive the stable data-state attribute.
      }
    }
  }

  /** True when something else (such as a group) gave the host its own role. */
  private get hostRoleExternal(): boolean {
    const role = this.getAttribute('role');
    return role !== null && role !== 'img';
  }

  private get badgeText(): string {
    const raw = typeof this.badge === 'string' ? Number(this.badge.trim()) : this.badge;
    if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
      const count = Math.floor(raw);
      return count > this.badgeMax ? `${this.formatNumber(this.badgeMax)}+` : this.formatNumber(count);
    }
    return formatBadge(this.badge, this.badgeMax);
  }

  private get ringKind(): WarAvatarRing | undefined {
    if (this.ring) return this.ring;
    return this.bordered ? 'solid' : undefined;
  }

  private get roleMark(): WarAvatarRoleMark | undefined {
    return this.mark && this.mark in ROLE_MARKS ? this.mark : undefined;
  }

  /** Where the role mark sits: it moves aside when the status uses its corner. */
  private get roleMarkCorner(): WarAvatarCorner {
    return this.status && this.statusPosition === 'bottom-start'
      ? 'top-start'
      : 'bottom-start';
  }

  private get hasOverlay(): boolean {
    return (
      !this.disabled &&
      ((typeof this.overlay === 'string' && this.overlay.trim() !== '') ||
        this.slottedOverlay)
    );
  }

  /** True when the silhouette placeholder is what the avatar shows. */
  private get showsSilhouette(): boolean {
    return (
      this.placeholder === 'silhouette' &&
      !this.anonymous &&
      this.fallbackKind() === 'icon'
    );
  }

  /**
   * Accessible name: the base name plus the information shown only visually
   * (status, badge, role mark, story ring).
   */
  private get accessibleName(): string {
    const base = this.baseName;
    if (this.anonymous) return base;
    const parts = [base];
    if (this.status) parts.push(this.status);
    const badge = this.badgeText;
    if (badge) parts.push(`${badge} notifications`);
    if (this.roleMark) parts.push(this.roleMark);
    if (this.ring === 'gradient')
      parts.push(this.seen ? 'story seen' : 'new story');
    return parts.filter(Boolean).join(', ');
  }

  /** Name without the decorations: `alt`, otherwise `name`; empty means decorative. */
  private get baseName(): string {
    if (this.anonymous) {
      return this.anonymousLabel?.trim() || DEFAULT_ANONYMOUS_LABEL;
    }
    let base =
      this.accessibleLabel?.trim() ||
      this.alt?.trim() ||
      this.name?.trim() ||
      '';
    if (!base && this.tiles.length) {
      base = this.tiles
        .map((tile) => tile.name || tile.text)
        .filter(Boolean)
        .join(', ');
    }
    if (!base && this.showsSilhouette) base = 'Unknown user';
    const kind = resolveKind(this.kind);
    if (base && kind !== 'person') {
      return `${base} (${this.kindLabel?.trim() || kind})`;
    }
    return base;
  }

  /** Which fallback layer is visible, if any. */
  private fallbackKind(): WarAvatarFallbackKind | undefined {
    if (this.anonymous) return 'icon';
    if (this.tiles.length) return undefined;
    if (this.phase === 'loading' || this.phase === 'loaded') return undefined;
    return this.initialsText() ? 'initials' : 'icon';
  }

  private initialsText(): string {
    const casing = this.initialsCase;
    const explicit = normalizeInitials(this.initials);
    if (explicit) return explicit;
    if (this.nameRules !== undefined || this.initialsLocale) {
      return applyCase(
        getInitialsWithRules(this.name, this.nameRules, this.initialsLocale),
        casing,
      );
    }
    return initialsOf(this.name, casing);
  }

  private readonly handleSlot = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    const has = slot.assignedNodes({ flatten: true }).length > 0;
    if (slot.name === 'mark') this.slottedMark = has;
    else if (slot.name === 'overlay') this.slottedOverlay = has;
    else if (slot.name === 'tooltip') this.slottedTooltip = has;
    else if (slot.name === 'empty') this.slottedEmpty = has;
  };

  private closeTip(): void {
    clearTimeout(this.tipTimer);
    this.tipTimer = undefined;
    if (this.tipOpen) this.tipOpen = false;
  }

  private openTip(immediate: boolean): void {
    if (!this.tipText) return;
    clearTimeout(this.tipTimer);
    const delay = immediate ? 0 : this.tooltipDelay;
    if (delay === 0) {
      this.tipOpen = true;
      return;
    }
    this.tipTimer = setTimeout(() => {
      this.tipOpen = true;
    }, delay);
  }

  private readonly handlePointerEnter = (event: Event): void => {
    if ((event as PointerEvent).pointerType === 'touch') return;
    this.hovered = true;
    this.syncStates();
    this.openTip(false);
  };

  private readonly handleFocusIn = (): void => {
    this.focused = true;
    this.syncStates();
    if (this.showOnFocus) this.openTip(false);
  };

  private readonly handlePointerLeave = (): void => {
    this.hovered = false;
    this.syncStates();
    if (!this.focused) this.closeTip();
  };

  private readonly handleFocusOut = (): void => {
    this.focused = false;
    this.syncStates();
    if (!this.hovered) this.closeTip();
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.isComposing) return;
    if (event.key === 'Escape') {
      if (!this.tipOpen) return;
      this.closeTip();
      this.emit('key', { key: 'Escape', action: 'dismiss' });
      event.stopPropagation();
      return;
    }
    if (this.interaction === 'static' || this.disabled) return;
    if (event.key === 'Enter' || event.key === ' ') {
      // Held keys must not repeat the action.
      if (event.repeat) {
        event.preventDefault();
        return;
      }
      this.emit('key', {
        key: event.key === ' ' ? 'Space' : 'Enter',
        action: 'activate',
      });
    }
  };

  /**
   * Handles a click once, whether it reaches the inner link or button first or
   * only the host (a programmatic `click()`, or a click on a static avatar).
   */
  private readonly handleClick = (event: MouseEvent): void => {
    if (this.handledClicks.has(event)) return;
    this.handledClicks.add(event);
    if (this.disabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (this.interaction !== 'static') {
      // A keyboard-triggered click has no pointer position (`detail` is 0).
      const source = event.detail === 0 ? 'keyboard' : 'pointer';
      if (!this.emit('activate', { source }, { cancelable: true })) {
        event.preventDefault();
        return;
      }
    }
    const href = this.interaction === 'link' ? this.safeHref : undefined;
    const proceed = this.emit<WarAvatarClickDetail>(
      'click',
      {
        value: this.resolvedValue,
        name: this.baseName,
        kind: resolveKind(this.kind),
        href,
        ctrlKey: event.ctrlKey,
        metaKey: event.metaKey,
        shiftKey: event.shiftKey,
        altKey: event.altKey,
      },
      { cancelable: true },
    );
    if (!proceed) {
      event.preventDefault();
      return;
    }
    if (this.selectable) {
      const selected = !this.selected;
      const allowed = this.emit<WarAvatarSelectDetail>(
        'select',
        { value: this.resolvedValue, name: this.cleanName, selected },
        { cancelable: true },
      );
      if (allowed) this.selected = selected;
    }
    if (this.interaction !== 'static' && this.announceLevel === 'verbose')
      this.live.announce(`${this.accessibleName || 'Avatar'} activated.`);
  };

  private readonly handleLoad = (event: Event): void => {
    const image = event.target as HTMLImageElement;
    this.phase = 'loaded';
    this.pending.push([
      'load',
      { src: image.currentSrc || image.getAttribute('src') || '' },
    ]);
  };

  private readonly handleError = (event: Event): void => {
    const image = event.target as HTMLImageElement;
    const src =
      image.currentSrc || image.getAttribute('src') || this.sourceKey() || '';
    const key = this.sourceKey();
    if (key) recordFailure(key);
    this.fail(src, 'load');
  };

  private renderImage() {
    const direct = this.src?.trim();
    const src = direct || this.resolvedSrc;
    const set = this.srcset?.trim();
    const position = parseFocalPoint(this.focalPoint);
    const tile = !direct && !set ? this.activeSprite : undefined;
    const style = tile
      ? `inline-size: ${tile.columns * 100}%; block-size: ${tile.rows * 100}%; ` +
        `object-fit: fill; transform: translate(${(-tile.column / tile.columns) * 100}%, ${(-tile.row / tile.rows) * 100}%)`
      : position
        ? `object-position: ${position}`
        : undefined;
    return keyed(
      `${this.attempt}:${src ?? ''}:${set ?? ''}`,
      html`<img
        part="image"
        alt=""
        aria-hidden="true"
        decoding="async"
        draggable="false"
        loading=${this.lazy ? 'lazy' : 'eager'}
        src=${ifDefined(src)}
        srcset=${ifDefined(set)}
        sizes=${ifDefined(set ? this.sizes?.trim() || undefined : undefined)}
        crossorigin=${ifDefined(resolveCrossOrigin(this.crossOrigin))}
        referrerpolicy=${resolveReferrerPolicy(this.referrerPolicy)}
        style=${ifDefined(style)}
        ?data-loaded=${this.phase === 'loaded'}
        @load=${this.handleLoad}
        @error=${this.handleError}
      />`,
    );
  }

  private renderFallback(kind: WarAvatarFallbackKind) {
    if (kind === 'initials') {
      return html`<span
        part="initials"
        data-case=${this.initialsCase}
        aria-hidden="true"
        >${this.initialsText()}</span
      >`;
    }
    if (this.showsSilhouette)
      return html`<span part="icon" aria-hidden="true"
        ><slot name="placeholder"
          >${svg`<svg class="silhouette" viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="8" r="4.5"></circle><path d="M3 22c0-5 4-8.5 9-8.5s9 3.5 9 8.5z"></path></svg>`}</slot
        ></span
      >`;
    const custom = this.fallbackIcon?.trim();
    return html`<span part="icon" aria-hidden="true"
      ><slot name="empty"
        ><slot name="icon"
        >${
          custom
            ? html`<span>${custom}</span>`
            : svg`<svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"></path></svg>`
        }</slot></slot
      ></span
    >`;
  }

  private renderTeam() {
    const count = this.tiles.length;
    return html`<span part="team" data-count=${count} aria-hidden="true">
      ${this.tiles.map((tile, index) => {
        const showImage = tile.src && !this.failedTiles.has(index);
        return html`<span part="tile"
          >${tile.text}${
            showImage
              ? html`<img
                  alt=""
                  decoding="async"
                  loading=${this.lazy ? 'lazy' : 'eager'}
                  src=${ifDefined(tile.src)}
                  crossorigin=${ifDefined(resolveCrossOrigin(this.crossOrigin))}
                  referrerpolicy=${resolveReferrerPolicy(this.referrerPolicy)}
                  @error=${() => {
                    this.failedTiles = new Set([...this.failedTiles, index]);
                  }}
                />`
              : nothing
          }</span
        >`;
      })}
    </span>`;
  }

  private renderMark() {
    const kind = resolveKind(this.kind);
    if (this.anonymous || kind === 'person') return nothing;
    return html`<span part="mark" data-kind=${kind} aria-hidden="true"
      ><slot name="mark"
        >${
          kind === 'bot'
            ? svg`<svg viewBox="0 0 24 24" focusable="false"><path fill-rule="evenodd" d="M11 3h2v2h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4zM9 11a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM15 11a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"></path></svg>`
            : svg`<svg viewBox="0 0 24 24" focusable="false"><path fill-rule="evenodd" d="M11 2h2v3h-2zM11 19h2v3h-2zM2 11h3v2H2zM19 11h3v2h-3zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"></path></svg>`
        }</slot
      ></span
    >`;
  }

  /** Role mark (`mark` attribute or slotted content) in a corner of the frame. */
  private renderRoleMark() {
    const kindMark = this.renderMark() !== nothing;
    const mark = this.roleMark ? ROLE_MARKS[this.roleMark] : undefined;
    if (kindMark) {
      // The `mark` slot already belongs to the bot or system mark.
      return mark
        ? html`<span
            part="mark"
            aria-hidden="true"
            data-tone=${mark.tone}
            data-corner=${this.roleMarkCorner}
            >${mark.glyph}</span
          >`
        : nothing;
    }
    if (!mark && !this.slottedMark)
      return html`<slot
        name="mark"
        hidden
        @slotchange=${this.handleSlot}
      ></slot>`;
    return html`<span
      part="mark"
      aria-hidden="true"
      data-tone=${ifDefined(mark?.tone)}
      data-corner=${this.roleMarkCorner}
      ><slot name="mark" @slotchange=${this.handleSlot}
        >${mark?.glyph ?? nothing}</slot
      ></span
    >`;
  }

  private renderStatus() {
    const status = this.status ? PRESENCE[this.status] : undefined;
    return status
      ? html`<span
          part="status"
          aria-hidden="true"
          data-status=${this.status}
          data-tone=${status.tone}
          data-corner=${this.statusPosition}
          >${status.glyph}</span
        >`
      : nothing;
  }

  private renderBadge() {
    const badge = this.badgeText;
    return badge
      ? html`<span part="badge" aria-hidden="true">${badge}</span>`
      : nothing;
  }

  private renderOverlay() {
    if (this.disabled)
      return html`<slot
        name="overlay"
        hidden
        @slotchange=${this.handleSlot}
      ></slot>`;
    return html`<span part="overlay" ?hidden=${!this.hasOverlay}
      ><slot name="overlay" @slotchange=${this.handleSlot}
        ><span aria-hidden="true">${(this.overlay ?? '').trim()}</span></slot
      ></span
    >`;
  }

  private renderText() {
    if (!this.rowMode) return nothing;
    const label = this.anonymous
      ? this.accessibleName
      : this.label?.trim() || '';
    const subtitle = this.anonymous ? '' : this.subtitle?.trim() || '';
    return html`<span part="text" style=${ifDefined(this.writingMode ? `writing-mode: ${this.writingMode}` : undefined)}
      >${
        label
          ? html`<span part="label" dir="auto" title=${label}>${this.pseudoLocale ? pseudoLocalize(label) : label}</span>`
          : nothing
      }${
        subtitle
          ? html`<span part="subtitle" dir="auto" title=${subtitle}>${this.pseudoLocale ? pseudoLocalize(subtitle) : subtitle}</span>`
          : nothing
      }</span
    >`;
  }

  private renderFace(kind: WarAvatarFallbackKind | undefined) {
    const placeholder = enumOr(this.placeholder, PLACEHOLDERS, 'skeleton');
    return html`${
      this.tiles.length && !this.anonymous ? this.renderTeam() : nothing
    }${
      (this.phase === 'loading' || this.phase === 'loaded') && this.sourceKey()
        ? this.renderImage()
        : nothing
    }${kind ? this.renderFallback(kind) : nothing}${
      this.phase === 'loading' &&
      this.placeholderShown &&
      placeholder !== 'none' &&
      placeholder !== 'silhouette'
        ? html`<span
            part="placeholder"
            data-kind=${placeholder}
            aria-hidden="true"
          ></span>`
        : nothing
    }${
      this.selectable && this.selected
        ? html`<span part="check" aria-hidden="true">✓</span>`
        : nothing
    }`;
  }

  protected override render() {
    const kind = this.fallbackKind();
    const color =
      this.colorFromName && !this.anonymous
        ? colorFromName(
            this.name,
            avatarPalette(this.colorScale, this.palette),
          )
        : undefined;
    const row = this.rowMode;
    const alt = !this.anonymous ? this.alt?.trim() : '';
    const style =
      kind && color
        ? {
            '--war-avatar-fill': color.background,
            '--war-avatar-text': color.foreground,
          }
        : {};
    const label = this.accessibleName || undefined;
    const interaction = this.interaction;
    const staticRow = row && interaction === 'static';
    const sprite = Boolean(this.activeSprite);
    const ring = this.ringKind;
    const ringValue = String(this.ringColor ?? '').trim();
    const ringColor =
      ring === 'solid' && isValidColor(ringValue) ? ringValue : undefined;
    const padding = this.padding ?? (this.fit === 'contain' ? 'sm' : undefined);
    const frameStyle = { '--war-avatar-ring-custom': ringColor };
    const face = this.renderFace(kind);
    const tipText = this.tipText;
    const hasTooltipSlot =
      this.slottedTooltip || Boolean(this.querySelector('[slot="tooltip"]'));
    const detailTip = Boolean(this.tooltipText?.trim() || hasTooltipSlot);
    // A tooltip with its own text is linked as a description, so it stays in the DOM.
    const tip = !tipText && !hasTooltipSlot
      ? nothing
      : detailTip
        ? html`<span
            part="tooltip"
            id=${this.tipId}
            role="tooltip"
            ?hidden=${!this.tipOpen}
            ><slot name="tooltip" @slotchange=${this.handleSlot}>${tipText}</slot></span
          >`
        : this.tipOpen
          ? html`<span
              part="tooltip"
              id=${this.tipId}
              role="tooltip"
              aria-hidden="true"
              ><slot name="tooltip" @slotchange=${this.handleSlot}>${tipText}</slot></span
            >`
          : nothing;
    const mode = this.textAlternative;
    const decorativeStatic = this.decorative && interaction === 'static';
    const showDescription = mode !== 'hidden' && !decorativeStatic;
    const describedBy =
      [
        showDescription ? this.descId : '',
        detailTip ? this.tipId : '',
        interaction !== 'static' && this.announceLevel === 'verbose'
          ? this.keysId
          : '',
      ]
        .filter(Boolean)
        .join(' ') || undefined;
    const focusableStatic = this.focusableStatic;
    const touch =
      this.touchTargets && (interaction !== 'static' || focusableStatic);
    const disabled = this.disabled ? 'true' : undefined;
    const tabindex = this.disabled ? '-1' : undefined;
    let base;
    if (interaction === 'link') {
      const target = this.target;
      base = html`<a
        part="base"
        style=${styleMap(style)}
        ?data-sprite=${sprite}
        data-fit=${this.fit}
        data-padding=${ifDefined(padding)}
        href=${ifDefined(this.disabled ? undefined : this.safeHref)}
        role=${ifDefined(this.disabled ? 'link' : undefined)}
        target=${ifDefined(target || undefined)}
        rel=${ifDefined(target === '_blank' ? 'noopener noreferrer' : undefined)}
        aria-label=${ifDefined(label)}
        aria-describedby=${ifDefined(describedBy)}
        aria-disabled=${ifDefined(disabled)}
        tabindex=${ifDefined(tabindex)}
        @click=${this.handleClick}
        >${face}</a
      >`;
    } else if (interaction === 'button') {
      base = html`<button
        part="base"
        type="button"
        style=${styleMap(style)}
        ?data-sprite=${sprite}
        data-fit=${this.fit}
        data-padding=${ifDefined(padding)}
        aria-label=${ifDefined(label)}
        aria-pressed=${ifDefined(
          this.selectable ? (this.selected ? 'true' : 'false') : undefined,
        )}
        aria-describedby=${ifDefined(describedBy)}
        aria-disabled=${ifDefined(disabled)}
        tabindex=${ifDefined(tabindex)}
        @click=${this.handleClick}
      >
        ${face}
      </button>`;
    } else {
      const inner = (this.hostRoleExternal || focusableStatic) && !row;
      const hidden = decorativeStatic || (inner && !label);
      base = html`<span
        part="base"
        style=${styleMap(style)}
        ?data-sprite=${sprite}
        data-fit=${this.fit}
        data-padding=${ifDefined(padding)}
        role=${ifDefined(inner && label && !decorativeStatic ? 'img' : undefined)}
        aria-label=${ifDefined(inner && !decorativeStatic ? label : undefined)}
        aria-describedby=${ifDefined(inner && label ? describedBy : undefined)}
        aria-hidden=${ifDefined(hidden && inner ? 'true' : undefined)}
        tabindex=${ifDefined(focusableStatic ? '0' : undefined)}
        >${face}</span
      >`;
    }
    return html`<span
        class="frame"
        part="frame avatar"
        ?data-touch-target=${touch}
        data-elevation=${this.elevation}
        ?data-ring=${ring !== undefined}
        style=${styleMap(frameStyle)}
        role=${ifDefined(staticRow && alt ? 'img' : undefined)}
        aria-label=${ifDefined(staticRow && alt ? alt : undefined)}
        aria-hidden=${ifDefined(staticRow && !alt ? 'true' : undefined)}
      >
        ${
          ring
            ? html`<span
                part="ring"
                aria-hidden="true"
                data-ring=${ring}
                ?data-seen=${ring === 'gradient' && this.seen}
              ></span>`
            : nothing
        }
        ${base}${this.copyValue ? html`<button part="copy" type="button" aria-label=${this.i18n.message('avatarCopyIdentity')} ?disabled=${this.disabled} @click=${this.handleCopyButtonClick}>⧉</button>` : nothing}${this.renderMark()}${this.renderRoleMark()}${this.renderStatus()}${this.renderBadge()}${this.renderOverlay()}${tip}
      </span>
      ${this.renderText()}${
        showDescription && (label || this.status || this.description)
          ? html`<span
              id=${this.descId}
              part="description"
              class=${mode === 'sr-only' ? 'sr-only' : ''}
              >${this.describe()}</span
            >`
          : nothing
      }${
        interaction !== 'static' && this.announceLevel === 'verbose'
          ? html`<span id=${this.keysId} class="sr-only"
              >${this.keymapHelp}</span
            >`
          : nothing
      }`;
  }
}

export type {
  WarAvatarCrossOrigin,
  WarAvatarKind,
  WarAvatarMember,
  WarAvatarNameRules,
  WarAvatarReferrerPolicy,
  WarAvatarResolver,
  WarAvatarSprite,
};

defineWarElement('avatar', WarAvatar);
