import {
  css,
  html,
  nothing,
  svg,
  type CSSResultGroup,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { keyed } from 'lit/directives/keyed.js';
import { styleMap } from 'lit/directives/style-map.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  WAR_APPEARANCES,
  WAR_SHAPES,
  WAR_SIZES,
  WAR_TONES,
  clamp,
  enumOr,
  toneStyles,
  type WarSize,
} from '../../base/variants.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  WAR_ICON_BUTTON_STATES,
  iconButtonStateNames,
} from './icon-button-theme.js';
import {
  formatIconButtonNumber,
  iconButtonLocaleDirection,
  iconButtonMessages,
  onIconButtonMessages,
  pseudoLocalize,
} from './icon-button-i18n.js';
import { MISSING_ICON } from './icon-builtins.js';
import {
  DEFAULT_ICON_SET,
  isIconName,
  resolveWarIcon,
  type WarIconLookup,
  type WarResolvedIcon,
} from './icon-registry.js';
import { safeHref, safeIconUrl, sanitizeSvg } from './icon-sanitizer.js';
import {
  joinParts,
  mergeBurst,
  type WarIconButtonVerbosity,
} from './icon-button-a11y.js';
import {
  parseResponsive,
  claimShortcut,
  matchesShortcut,
  parseShortcut,
  shortcutId,
  toMs,
} from './icon-button-actions.js';
import { en as iconButtonEnglish } from '@warlockcode/warui-core/i18n/messages/icon-button';
import { registerMessages } from '../../base/messages.js';

registerMessages('icon-button', 'en', iconButtonEnglish);

export {
  clearWarIconCache,
  registerWarIconSet,
  registerWarIcons,
  unregisterWarIconSet,
  type WarFontIconSet,
  type WarIconSet,
  type WarSpriteIconSet,
  type WarSvgIconSet,
} from './icon-registry.js';
export { safeHref, safeIconUrl, sanitizeSvg } from './icon-sanitizer.js';

/** Icon names that are flipped in right-to-left layouts by `mirror="auto"`. Plain data: add or remove names. */
export const WAR_MIRRORED_ICONS: Set<string> = new Set([
  'arrow-left',
  'arrow-right',
  'chevron-left',
  'chevron-right',
  'undo',
  'redo',
  'back',
  'forward',
  'send',
  'reply',
]);

/** Animation presets, played once per state change. */
export const WAR_ICON_ANIMATIONS = [
  'none',
  'spin',
  'bounce',
  'pulse',
  'shake',
] as const;
const LABEL_POSITIONS = ['end', 'start', 'top', 'bottom'] as const;
const MIRRORS = ['auto', 'always', 'never'] as const;
const TYPES = ['button', 'submit', 'reset'] as const;
const FONT_SHEETS = new WeakMap<object, CSSStyleSheet>();
const MIN_ICON_PX = 8;
const MAX_ICON_PX = 128;
const COLOR =
  /^(#[\da-f]{3,8}|[a-z]{3,30}|(rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch)\([\d\s.,%/a-z-]{1,60}\)|var\(--[\w-]{1,60}\))$/i;

export type WarIconButtonSize = WarSize;
export type WarIconButtonLabelPosition = (typeof LABEL_POSITIONS)[number];
export type WarIconButtonMirror = (typeof MIRRORS)[number];
export type WarIconButtonAnimation = (typeof WAR_ICON_ANIMATIONS)[number];
export type WarIconButtonType = (typeof TYPES)[number];
/** Read-only: `idle` (no icon), `loading` (lazy or async), `ready`, or `fallback` (missing/invalid/failed). */
export type WarIconState = 'idle' | 'loading' | 'ready' | 'fallback';
export type WarIconErrorReason = 'not-found' | 'invalid' | 'load-failed';
export interface WarIconButtonErrorDetail {
  reason: WarIconErrorReason;
  icon: string;
}

type IconView =
  | { state: 'idle' | 'loading' | 'fallback' }
  | { state: 'ready'; node: Element }
  | { state: 'ready'; font: string; css?: string; owner: object }
  | { state: 'ready'; sprite: string }
  | { state: 'ready'; url: string };

/** Parses `icon-size`: a number or `<n>px` (8-128) or `<n>rem|em` (0.5-8). Anything else is `undefined`. */
export function parseIconSize(value: unknown): string | undefined {
  const match = /^\s*(\d+(?:\.\d+)?)\s*(px|rem|em)?\s*$/.exec(
    typeof value === 'number' || typeof value === 'string' ? String(value) : '',
  );
  if (!match) return undefined;
  const n = Number(match[1]);
  if (match[2] === 'rem' || match[2] === 'em')
    return `${clamp(n, 0.5, 8)}${match[2]}`;
  return `${clamp(n, MIN_ICON_PX, MAX_ICON_PX)}px`;
}

/** Validates `color`: a safe CSS colour or a tone name. `currentColor`/`inherit` resolve to `undefined` (inherit). */
export function parseIconColor(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (/^(currentcolor|inherit)$/i.test(text) || !COLOR.test(text))
    return undefined;
  return (WAR_TONES as readonly string[]).includes(text)
    ? `var(--war-color-${text})`
    : text;
}

/** Accepts only gradients and plain colours; URLs, scripts and braces are dropped. */
export function safeBackground(value: unknown): string | undefined {
  const v = typeof value === 'string' ? value.trim() : '';
  if (!v || v.length > 300 || /url\(|expression|[;{}<>\\]|@import/i.test(v))
    return undefined;
  return /^(linear-gradient|radial-gradient|conic-gradient|#|rgb|hsl|var\()/i.test(
    v,
  ) || /^[a-z]+$/i.test(v)
    ? v
    : undefined;
}

/**
 * Icon-only action: a native button (or link) whose accessible name is `label`.
 * @tag war-icon-button
 * @attr {string} icon - Icon: a name (`heart`, or `set:name`), SVG markup (starts with `<`, sanitised) or a URL (`https:`, relative or `data:image/*`).
 * @attr {string} icon-set - Set used for plain names (`default` holds the built-ins). Font and sprite sets are registered with `registerWarIconSet`.
 * @attr {boolean} filled - Prefer the filled pair (`<name>-filled`); falls back to the outlined icon.
 * @attr {boolean} active - Active/selected state: shows `active-icon`, or the filled pair when none is set.
 * @attr {string} active-icon - Icon for the active state (same forms as `icon`).
 * @attr {boolean} toggle - Click toggles `active` and exposes `aria-pressed`.
 * @attr {string} label - Required accessible name (a development warning is printed when missing).
 * @attr {boolean} show-label - Also show the label as text.
 * @attr {string} label-position - `end` (default), `start`, `top` or `bottom` (logical, follows direction).
 * @attr {number} label-min-width-px - Hide the visible label when the viewport is narrower than this many pixels.
 * @attr {string} icon-size - Custom icon size: number or `px` (8-128), `rem`/`em` (0.5-8). Overrides `size` for the icon.
 * @attr {string} color - Icon colour override: safe CSS colour or tone name. Default is `currentColor`.
 * @attr {WarSize} size - `xs | sm | md | lg | xl`; invalid values fall back to `md`.
 * @attr {WarTone} tone - Semantic colour role. Invalid values are ignored.
 * @attr {WarAppearance} appearance - `filled | outlined | soft`. Invalid values are ignored.
 * @attr {WarShape} shape - `circle | rounded | square | pill`; invalid values fall back to `rounded`.
 * @attr {string} mirror - `auto` (flip directional names in RTL), `always` or `never`.
 * @attr {boolean} lazy - Resolve the icon only once the button is visible, showing a placeholder meanwhile.
 * @attr {string} image - Image URL shown instead of an icon (avatar); `label` is its text alternative.
 * @attr {string} animation - `none | spin | bounce | pulse | shake`, played on icon or `active` changes (never under reduced motion).
 * @attr {boolean} disabled - Remove from the tab order and block activation.
 * @attr {string} href - Render a link (`http(s):`, `mailto:`, `tel:` or relative only).
 * @attr {string} target - Link target context.
 * @attr {string} rel - Link relationship.
 * @attr {string} type - `button | submit | reset`.
 * @attr {string} form - ID of the associated form.
 * @attr {string} name - Submitter name.
 * @attr {string} value - Submitter value.
 * @slot - Custom icon (author-owned DOM, such as an inline `<svg>`); takes precedence over `icon`.
 * @fires {CustomEvent<{type:string}>} war-icon-button-click - Cancelable, before activation.
 * @fires {CustomEvent<{active:boolean}>} war-icon-button-toggle - After `toggle` changes `active`.
 * @fires {CustomEvent<{reason:string,icon:string}>} war-icon-button-error - The fallback icon is shown.
 * @attr {string} theme - `light | dark | auto | high-contrast`; `auto` follows the system.
 * @attr {string} palette - `default | sequential | diverging | categorical` colour scale.
 * @attr {number} font-scale - Multiplier for the label and badge text (0.5-3).
 * @attr {string} locale - Locale for formatting and texts (defaults to `lang`). Changing it fires `war-icon-button-localechange`.
 * @attr {string} numbering-system - Digit system such as `arab`, `deva` or `latn`; values stay plain numbers.
 * @attr {string} badge-format - `decimal | compact | percent | currency | unit` for a numeric badge.
 * @attr {string} currency - ISO currency code for `badge-format="currency"`.
 * @attr {string} unit - Unit for `badge-format="unit"` (for example `kilometer`).
 * @attr {string} bidi - `isolate | plaintext | none` text isolation for the label.
 * @attr {boolean} pseudo-locale - Test mode: lengthens text, mirrors layout and marks untranslated strings.
 * @attr {string} writing-mode - `horizontal-tb | vertical-rl | vertical-lr` for the label.
 * @attr {number} line-height - Label line height multiplier (0.8-4).
 * @fires {CustomEvent<{locale:string,dir:string}>} war-icon-button-localechange - After `locale` changes.
 * @slot tooltip - Custom tooltip content; replaces the `tooltip` text.
 * @slot empty - Shown when the button has neither icon nor label.
 * @csspart base - Native control.
 * @csspart icon - Icon wrapper.
 * @csspart label - Visible label text.
 * @csspart badge - Badge overlay.
 * @csspart tip - Tooltip.
 * @csspart ring - Progress ring.
 * @csspart indicator - Indicator mark.
 * @csspart state - Success or error glyph.
 * @csspart caret - Menu caret.
 * @csspart menu - Menu container.
 * @csspart status - Live status text.
 * @cssprop --war-icon-button-padding - Inner padding (density sets the default).
 * @cssprop --war-icon-button-font-scale - Text scale multiplier.
 * @cssprop --war-icon-button-icon-size - Icon size.
 * @cssprop --war-icon-button-icon-color - Icon colour (also `-hover`, `-active`, `-disabled`).
 * @cssprop --war-icon-button-animation-duration - Animation duration.
 */
export class WarIconButton extends WarElement {
  static readonly formAssociated = true;
  static development = false;
  static override properties = {
    icon: { reflect: true },
    iconSet: { attribute: 'icon-set', reflect: true },
    filled: { type: Boolean, reflect: true },
    active: { type: Boolean, reflect: true },
    activeIcon: { attribute: 'active-icon', reflect: true },
    toggle: { type: Boolean, reflect: true },
    label: { reflect: true },
    locale: { reflect: true },
    numberingSystem: { attribute: 'numbering-system', reflect: true },
    badgeFormat: { attribute: 'badge-format', reflect: true },
    currency: { reflect: true },
    unit: { reflect: true },
    bidi: { reflect: true },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale', reflect: true },
    writingMode: { attribute: 'writing-mode', reflect: true },
    lineHeight: { type: Number, attribute: 'line-height', reflect: true },
    theme: { reflect: true },
    palette: { reflect: true },
    fontScale: { type: Number, attribute: 'font-scale', reflect: true },
    showLabel: { type: Boolean, attribute: 'show-label', reflect: true },
    labelPosition: { attribute: 'label-position', reflect: true },
    labelMinWidthPx: { type: Number, attribute: 'label-min-width-px' },
    iconSize: { attribute: 'icon-size', reflect: true },
    color: { reflect: true },
    size: { reflect: true },
    tone: { reflect: true },
    appearance: { reflect: true },
    shape: { reflect: true },
    mirror: { reflect: true },
    lazy: { type: Boolean, reflect: true },
    image: { reflect: true },
    animation: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    href: { reflect: true },
    target: { reflect: true },
    rel: { reflect: true },
    type: { reflect: true },
    name: { reflect: true },
    value: { reflect: true },
    badge: { reflect: true },
    progress: { type: Number, reflect: true },
    elevation: { reflect: true },
    background: { reflect: true },
    tooltip: { reflect: true },
    density: { reflect: true },
    indicator: { reflect: true },
    loading: { type: Boolean, reflect: true },
    disabledReason: { attribute: 'disabled-reason', reflect: true },
    focusableDisabled: { type: Boolean, attribute: 'focusable-disabled' },
    confirm: { reflect: true },
    confirmTimeout: { type: Number, attribute: 'confirm-timeout' },
    longPress: { type: Number, attribute: 'long-press' },
    repeat: { type: Number },
    secondary: { type: Boolean },
    feedbackDuration: { type: Number, attribute: 'feedback-duration' },
    debounce: { type: Number },
    throttle: { type: Number },
    shortcut: { reflect: true },
    menu: { type: Boolean, reflect: true },
    controlled: { type: Boolean },
    pending: { state: true },
    confirming: { state: true },
    feedback: { state: true },
    menuOpen: { state: true },
    reveal: { reflect: true },
    anchor: { reflect: true },
    adornment: { type: Boolean, reflect: true },
    persistKey: { attribute: 'persist-key' },
    persistStorage: { attribute: 'persist-storage' },
    responsive: {},
    tabStop: { attribute: 'tab-stop', reflect: true },
    description: { reflect: true },
    textAlt: { attribute: 'text-alt', reflect: true },
    verbosity: { reflect: true },
    focusFallback: { attribute: 'focus-fallback' },
    motion: { reflect: true },
    touchTarget: { type: Boolean, attribute: 'touch-target', reflect: true },
    itemPosition: { type: Number, attribute: 'item-position' },
    itemCount: { type: Number, attribute: 'item-count' },
    liveText: { state: true },
    tipOpen: { state: true },
    tipDismissed: { state: true },
    view: { state: true },
    hasSlotted: { state: true },
    labelNarrow: { state: true },
    imageFailed: { state: true },
    visible: { state: true },
    disabledByForm: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
        --war-icon-button-fill: var(--war-color-primary);
        --war-icon-button-text: var(--war-color-on-primary);
        --war-icon-button-stroke: var(--war-color-primary);
        --_icon: 1.5rem;
        --_radius: var(--war-radius-md);
      }
      :host([size='xs']) {
        --_icon: 1rem;
      }
      :host([size='sm']) {
        --_icon: 1.25rem;
      }
      :host([size='lg']) {
        --_icon: 1.75rem;
      }
      :host([size='xl']) {
        --_icon: 2rem;
      }
      :host([shape='circle']) {
        --_radius: 50%;
      }
      :host([shape='square']) {
        --_radius: 0;
      }
      :host([shape='pill']) {
        --_radius: 9999px;
      }
      ${toneStyles('icon-button')}
      [part='base'] {
        --_size: var(--war-icon-button-icon-size, var(--_icon));
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-space-xs);
        min-inline-size: calc(var(--_size) + 2 * var(--war-space-sm));
        min-block-size: calc(var(--_size) + 2 * var(--war-space-sm));
        padding: var(--war-icon-button-padding, var(--war-space-sm));
        border: var(--war-border-width) solid var(--war-icon-button-stroke);
        border-radius: var(--war-icon-button-radius, var(--_radius));
        background: var(
          --war-icon-button-background,
          var(--war-icon-button-fill)
        );
        color: var(--war-icon-button-foreground, var(--war-icon-button-text));
        font: inherit;
        font-family: var(--war-font-family, inherit);
        font-size: calc(1em * var(--war-icon-button-font-scale, 1));
        text-decoration: none;
        cursor: pointer;
      }
      :host([density='comfortable']) [part='base'] {
        padding: var(--war-icon-button-padding, var(--war-space-sm));
      }
      :host([density='spacious']) [part='base'] {
        padding: var(--war-icon-button-padding, var(--war-space-md));
        min-inline-size: calc(var(--_size) + 2 * var(--war-space-md));
        min-block-size: calc(var(--_size) + 2 * var(--war-space-md));
      }
      :host([theme='light']) {
        color-scheme: light;
      }
      :host([theme='dark']) {
        color-scheme: dark;
      }
      :host([theme='auto']) {
        color-scheme: light dark;
      }
      @media print {
        :host([theme='dark']),
        :host([theme='auto']) {
          color-scheme: light;
        }
      }
      :host([theme='high-contrast']) {
        --war-icon-button-stroke: CanvasText;
        --war-icon-button-fill: Canvas;
        --war-icon-button-text: CanvasText;
        --war-border-width: 3px;
        color-scheme: light dark;
      }
      :host([theme='high-contrast']) [part='base']:focus-visible {
        outline: 4px solid Highlight;
        outline-offset: 3px;
      }
      :host([theme='high-contrast']) [part='base'][aria-pressed='true'] {
        border-style: double;
        text-decoration: underline;
      }
      :host([palette='sequential']) {
        --war-icon-button-fill: color-mix(
          in srgb,
          var(--war-color-primary) 70%,
          Canvas
        );
        --war-icon-button-stroke: var(--war-color-primary);
      }
      :host([palette='diverging']) {
        --war-icon-button-fill: var(--war-color-info);
        --war-icon-button-stroke: var(--war-color-warning);
        --war-icon-button-text: var(
          --war-color-on-info,
          var(--war-color-on-primary)
        );
      }
      :host([palette='categorical']) {
        --war-icon-button-fill: var(--war-color-success);
        --war-icon-button-stroke: var(--war-color-success);
        --war-icon-button-text: var(
          --war-color-on-success,
          var(--war-color-on-primary)
        );
      }
      [part='label'] {
        line-height: var(--war-icon-button-line-height, inherit);
        overflow: visible;
      }
      [part='label'][data-bidi='isolate'] {
        unicode-bidi: isolate;
      }
      [part='label'][data-bidi='plaintext'] {
        unicode-bidi: plaintext;
      }
      :host([writing-mode='vertical-rl']) [part='label'] {
        writing-mode: vertical-rl;
      }
      :host([writing-mode='vertical-lr']) [part='label'] {
        writing-mode: vertical-lr;
      }
      :host([writing-mode='horizontal-tb']) [part='label'] {
        writing-mode: horizontal-tb;
      }
      :host([pseudo-locale]) [part='base'] {
        direction: rtl;
      }
      [part='badge'] {
        font-variant-numeric: tabular-nums;
        font-size: calc(0.7rem * var(--war-icon-button-font-scale, 1));
      }
      :host([density='compact']) [part='base'] {
        padding: var(--war-space-xs);
        min-inline-size: var(--_size);
        min-block-size: var(--_size);
      }
      :host([density='compact']) {
        padding: var(--war-space-xs);
      }
      :host {
        position: relative;
      }
      :host([elevation='1']) [part='base'] {
        box-shadow: var(
          --war-shadow-sm,
          0 1px 3px color-mix(in srgb, currentColor 30%, transparent)
        );
      }
      :host([elevation='2']) [part='base'] {
        box-shadow: var(
          --war-shadow-md,
          0 3px 8px color-mix(in srgb, currentColor 30%, transparent)
        );
      }
      :host([elevation='3']) [part='base'] {
        box-shadow: var(
          --war-shadow-lg,
          0 8px 20px color-mix(in srgb, currentColor 35%, transparent)
        );
      }
      [part='badge'] {
        position: absolute;
        inset-block-start: 0;
        inset-inline-end: 0;
        transform: translate(25%, -25%);
        min-inline-size: 1.1em;
        block-size: 1.1em;
        padding-inline: 0.25em;
        box-sizing: border-box;
        border-radius: 9999px;
        background: var(--war-color-danger);
        color: var(--war-color-on-danger);
        font-size: 0.7rem;
        line-height: 1.1em;
        text-align: center;
        pointer-events: none;
      }
      :host(:dir(rtl)) [part='badge'] {
        transform: translate(-25%, -25%);
      }
      [part='badge'][data-dot] {
        min-inline-size: 0.6em;
        block-size: 0.6em;
        padding: 0;
      }
      [part='ring'] {
        position: absolute;
        inset: -3px;
        border-radius: var(--_radius);
        pointer-events: none;
        background: conic-gradient(
          var(--war-icon-button-stroke) calc(var(--_progress) * 1%),
          transparent 0
        );
        mask: radial-gradient(
          closest-side,
          transparent calc(100% - 3px),
          canvastext calc(100% - 2px)
        );
      }
      [part='indicator'] {
        position: absolute;
        inset-inline: 20%;
        inset-block-end: 0;
        block-size: 3px;
        border-radius: 2px;
        background: currentColor;
        pointer-events: none;
      }
      [part='indicator'][data-style='fill'] {
        inset: 0;
        block-size: auto;
        border-radius: var(--_radius);
        background: currentColor;
        opacity: 0.18;
      }
      [part='base'] {
        position: relative;
      }
      :host([reveal='hover']) {
        opacity: var(--war-icon-button-reveal, 0);
        transition: opacity 120ms;
      }
      :host([reveal='hover']:hover),
      :host([reveal='hover']:focus-within) {
        opacity: 1;
      }
      @media (hover: none) {
        :host([reveal='hover']) {
          opacity: 1;
        }
      }
      :host([anchor]) {
        position: absolute;
        z-index: 1;
        --_edge: var(--war-icon-button-offset, var(--war-space-sm));
      }
      :host([anchor='top-end']) {
        inset-block-start: max(var(--_edge), env(safe-area-inset-top, 0px));
        inset-inline-end: max(var(--_edge), env(safe-area-inset-right, 0px));
      }
      :host([anchor='top-start']) {
        inset-block-start: max(var(--_edge), env(safe-area-inset-top, 0px));
        inset-inline-start: max(var(--_edge), env(safe-area-inset-left, 0px));
      }
      :host([anchor='bottom-end']) {
        inset-block-end: max(var(--_edge), env(safe-area-inset-bottom, 0px));
        inset-inline-end: max(var(--_edge), env(safe-area-inset-right, 0px));
      }
      :host([anchor='bottom-start']) {
        inset-block-end: max(var(--_edge), env(safe-area-inset-bottom, 0px));
        inset-inline-start: max(var(--_edge), env(safe-area-inset-left, 0px));
      }
      :host([adornment]) {
        position: absolute;
        inset-inline-end: var(--war-space-xs);
        inset-block-start: 50%;
        translate: 0 -50%;
      }
      :host([data-responsive-hidden]) {
        display: none;
      }
      :host([data-responsive-size='md']) {
        --_icon: 1.5rem;
      }
      :host([data-responsive-size='xs']) {
        --_icon: 1rem;
      }
      :host([data-responsive-size='sm']) {
        --_icon: 1.25rem;
      }
      :host([data-responsive-size='lg']) {
        --_icon: 1.75rem;
      }
      :host([data-responsive-size='xl']) {
        --_icon: 2rem;
      }
      [part='base'][data-state] [part='icon'] {
        visibility: hidden;
      }
      [part='state'] {
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
        font-weight: 700;
      }
      [part='state'][data-kind='loading']::before {
        content: '';
        inline-size: 1em;
        block-size: 1em;
        border: 2px solid currentColor;
        border-inline-end-color: transparent;
        border-radius: 50%;
        animation: war-ib-spin 0.8s linear infinite;
      }
      @keyframes war-ib-spin {
        to {
          transform: rotate(360deg);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='state'][data-kind='loading']::before {
          animation: none;
        }
      }
      [part='caret']::after {
        content: '';
        display: inline-block;
        margin-inline-start: 0.2em;
        border: 0.3em solid transparent;
        border-block-start-color: currentColor;
        translate: 0 0.15em;
      }
      [part='menu'] {
        position: absolute;
        inset-block-start: 100%;
        inset-inline-start: 0;
        z-index: 10;
        min-inline-size: 100%;
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        border: var(--war-border-width) solid
          var(--war-color-outline, currentColor);
        border-radius: var(--war-radius-md);
        box-shadow: var(--war-shadow-md, none);
      }
      [part='menu'][hidden] {
        display: none;
      }
      .sr {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [part='base']:focus-visible {
        outline: var(--war-focus-ring-width, 2px) solid
          var(--war-color-focus-ring, currentColor);
        outline-offset: 2px;
      }
      [part='tip'] {
        position: absolute;
        inset-block-start: 100%;
        inset-inline-start: 50%;
        translate: -50% 0.25rem;
        z-index: 20;
        inline-size: max-content;
        max-inline-size: 16rem;
        padding: var(--war-space-xs) var(--war-space-sm);
        border-radius: var(--war-radius-sm);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        border: var(--war-border-width) solid
          var(--war-color-outline, currentColor);
        font-size: var(--war-font-size-sm);
      }
      [part='tip'][hidden] {
        display: none;
      }
      [part='text-alt']:not(.sr) {
        display: block;
        font-size: var(--war-font-size-sm);
      }
      :host([motion='reduce']) *,
      :host([motion='reduce']) *::before {
        animation: none !important;
        transition: none !important;
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) *,
        :host(:not([motion='full'])) *::before {
          animation: none !important;
          transition: none !important;
        }
      }
      :host([touch-target]) [part='base'] {
        min-inline-size: 2.75rem;
        min-block-size: 2.75rem;
      }
      @media (pointer: coarse) {
        [part='base'] {
          min-inline-size: 2.75rem;
          min-block-size: 2.75rem;
        }
      }
      [part='label'] {
        overflow-wrap: anywhere;
      }
      @media (forced-colors: active) {
        [part='base'] {
          border: 2px solid ButtonText;
          color: ButtonText;
          forced-color-adjust: none;
        }
        [part='base'][aria-pressed='true'] {
          background: Highlight;
          color: HighlightText;
          border-style: double;
          border-width: 4px;
        }
        [part='base']:focus-visible {
          outline: 3px solid Highlight;
          outline-offset: 3px;
        }
        [part='base'][aria-disabled='true'] {
          color: GrayText;
          border-style: dashed;
        }
        [part='tip'] {
          border: 1px solid CanvasText;
        }
      }
      [part='base'][data-label='start'] {
        flex-direction: row-reverse;
      }
      [part='base'][data-label='top'] {
        flex-direction: column-reverse;
      }
      [part='base'][data-label='bottom'] {
        flex-direction: column;
      }
      [part='base'][data-label] {
        padding-inline: var(--war-space-md);
      }
      [part='base'][aria-disabled='true'] {
        background: var(--war-color-disabled);
        border-color: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='icon'],
      [part='icon'] > .glyph,
      .image {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: var(--_size);
        block-size: var(--_size);
        flex: none;
        line-height: 1;
        color: var(--war-icon-button-icon-color, currentColor);
      }
      [part='base']:hover [part='icon'] {
        color: var(
          --war-icon-button-icon-color-hover,
          var(--war-icon-button-icon-color, currentColor)
        );
      }
      [part='base']:active [part='icon'] {
        color: var(
          --war-icon-button-icon-color-active,
          var(--war-icon-button-icon-color, currentColor)
        );
      }
      [part='base'][aria-disabled='true'] [part='icon'] {
        color: var(--war-icon-button-icon-color-disabled, currentColor);
      }
      [part='icon'] {
        contain: paint;
      }
      [part='icon'] svg {
        inline-size: 100%;
        block-size: 100%;
        overflow: hidden;
        fill: currentColor;
      }
      ::slotted(svg),
      ::slotted(img) {
        inline-size: 100%;
        block-size: 100%;
        overflow: visible;
        fill: currentColor;
      }
      ::slotted(*) {
        inline-size: var(--_size);
        block-size: var(--_size);
      }
      [part='icon'] svg[stroke] {
        fill: none;
      }
      .image {
        object-fit: cover;
        border-radius: var(--_radius);
      }
      [part='icon'] img {
        inline-size: 100%;
        block-size: 100%;
        object-fit: contain;
      }
      [part='icon'][data-mirrored] {
        transform: scaleX(-1);
      }
      [part='icon'][data-state='loading'] {
        background: currentColor;
        opacity: 0.2;
        border-radius: var(--war-radius-sm);
      }
      [part='label'] {
        font-weight: var(--war-font-weight-semibold);
        white-space: nowrap;
      }
      [part='icon'][data-animation] {
        animation-duration: var(
          --war-icon-button-animation-duration,
          var(--war-duration-slow, 300ms)
        );
        animation-timing-function: ease-out;
      }
      [data-animation='spin'] {
        animation-name: war-icon-spin;
      }
      [data-animation='bounce'] {
        animation-name: war-icon-bounce;
      }
      [data-animation='pulse'] {
        animation-name: war-icon-pulse;
      }
      [data-animation='shake'] {
        animation-name: war-icon-shake;
      }
      @keyframes war-icon-spin {
        to {
          transform: rotate(1turn);
        }
      }
      @keyframes war-icon-bounce {
        40% {
          transform: translateY(-25%);
        }
        70% {
          transform: translateY(5%);
        }
      }
      @keyframes war-icon-pulse {
        50% {
          transform: scale(1.25);
        }
      }
      @keyframes war-icon-shake {
        25% {
          translate: -10% 0;
        }
        75% {
          translate: 10% 0;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='icon'][data-animation] {
          animation: none;
        }
      }
      @media (forced-colors: active) {
        [part='base'] {
          border-color: ButtonText;
          color: ButtonText;
          background: ButtonFace;
        }
        [part='icon'] {
          color: ButtonText;
          forced-color-adjust: none;
        }
        [part='base'][aria-disabled='true'],
        [part='base'][aria-disabled='true'] [part='icon'] {
          color: GrayText;
          border-color: GrayText;
        }
      }
    `,
  ];

  declare icon: string;
  declare iconSet: string;
  declare filled: boolean;
  declare active: boolean;
  declare activeIcon: string;
  declare toggle: boolean;
  declare label: string;
  declare locale: string | undefined;
  declare numberingSystem: string | undefined;
  declare badgeFormat:
    'decimal' | 'compact' | 'percent' | 'currency' | 'unit' | undefined;
  declare currency: string | undefined;
  declare unit: string | undefined;
  declare bidi: 'isolate' | 'plaintext' | 'none' | undefined;
  declare pseudoLocale: boolean;
  declare writingMode:
    'horizontal-tb' | 'vertical-rl' | 'vertical-lr' | undefined;
  declare lineHeight: number | undefined;
  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast' | undefined;
  declare palette:
    'default' | 'sequential' | 'diverging' | 'categorical' | undefined;
  declare fontScale: number | undefined;
  declare showLabel: boolean;
  declare labelPosition: 'end' | 'start' | 'top' | 'bottom';
  declare labelMinWidthPx: number | undefined;
  declare iconSize: string | undefined;
  declare color: string | undefined;
  declare size: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  declare tone:
    | 'primary'
    | 'neutral'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | undefined;
  declare appearance: 'filled' | 'outlined' | 'soft' | undefined;
  declare shape: 'circle' | 'rounded' | 'square' | 'pill';
  declare mirror: 'auto' | 'always' | 'never';
  declare lazy: boolean;
  declare image: string | undefined;
  declare animation: 'none' | 'spin' | 'bounce' | 'pulse' | 'shake';
  declare disabled: boolean;
  declare href: string | undefined;
  declare target: string | undefined;
  declare rel: string | undefined;
  declare type: 'button' | 'submit' | 'reset';
  declare name: string;
  declare badge: string | undefined;
  declare progress: number | undefined;
  declare elevation: string | undefined;
  declare background: string | undefined;
  declare tooltip: string | undefined;
  declare density: string | undefined;
  declare indicator: string | undefined;
  declare value: string;
  declare loading: boolean;
  declare disabledReason: string | undefined;
  declare focusableDisabled: boolean;
  declare confirm: string | undefined;
  declare confirmTimeout: number | undefined;
  declare longPress: number | undefined;
  declare repeat: number | undefined;
  declare secondary: boolean;
  declare feedbackDuration: number | undefined;
  declare debounce: number | undefined;
  declare throttle: number | undefined;
  declare shortcut: string | undefined;
  declare menu: boolean;
  declare controlled: boolean;
  declare private pending: boolean;
  declare private confirming: boolean;
  declare private feedback: 'success' | 'error' | undefined;
  declare private menuOpen: boolean;
  declare reveal: string | undefined;
  declare anchor: string | undefined;
  declare adornment: boolean;
  declare persistKey: string | undefined;
  declare persistStorage: 'local' | 'session' | undefined;
  declare responsive: string | undefined;
  declare tabStop: 'auto' | 'none' | undefined;
  declare description: string | undefined;
  declare textAlt: 'visible' | 'sr' | undefined;
  declare verbosity: WarIconButtonVerbosity;
  declare focusFallback: string | undefined;
  declare motion: 'auto' | 'reduce' | 'full';
  declare touchTarget: boolean;
  declare itemPosition: number | undefined;
  declare itemCount: number | undefined;
  declare private liveText: string;
  declare private tipOpen: boolean;
  declare private tipDismissed: boolean;
  private burst: string[] = [];
  private changeLog: string[] = [];
  private hadFocus = false;
  private pendingFocus: FocusOptions | undefined;
  private pendingClick = false;
  /** Handler run after a click; a returned promise puts the button in a busy state and drives success/error feedback. */
  action: (() => unknown) | undefined;
  private lastClick = 0;
  private suppressClick = false;
  private timers: Record<string, ReturnType<typeof setTimeout> | undefined> =
    {};
  private repeatCount = 0;
  private shortcutRelease: (() => void) | undefined;
  declare private view: IconView;
  declare private hasSlotted: boolean;
  declare private labelNarrow: boolean;
  declare private imageFailed: boolean;
  declare private visible: boolean;
  declare private disabledByForm: boolean;

  private readonly localize = new LocalizeController(this, iconButtonMessages);
  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
  private requestKey = '';
  private token = 0;
  private animationRun = 0;
  private pendingError: WarIconButtonErrorDetail | undefined;
  private stopWidth: (() => void) | undefined;
  private stopVisible: (() => void) | undefined;
  private fontSheet: CSSStyleSheet | undefined;
  private missingNode: Element | null | undefined;

  constructor() {
    super();
    this.icon = '';
    this.iconSet = DEFAULT_ICON_SET;
    this.filled = false;
    this.active = false;
    this.activeIcon = '';
    this.toggle = false;
    this.label = '';
    this.showLabel = false;
    this.labelPosition = 'end';
    this.size = 'md';
    this.shape = 'rounded';
    this.mirror = 'auto';
    this.lazy = false;
    this.animation = 'none';
    this.disabled = false;
    this.type = 'button';
    this.name = '';
    this.value = '';
    this.view = { state: 'idle' };
    this.hasSlotted = false;
    this.labelNarrow = false;
    this.imageFailed = false;
    this.visible = false;
    this.disabledByForm = false;
    this.loading = false;
    this.focusableDisabled = false;
    this.secondary = false;
    this.menu = false;
    this.controlled = false;
    this.pending = false;
    this.confirming = false;
    this.menuOpen = false;
    this.adornment = false;
    this.verbosity = 'brief';
    this.motion = 'auto';
    this.touchTarget = false;
    this.liveText = '';
    this.tipOpen = false;
    this.tipDismissed = false;
    this.pseudoLocale = false;
    this.addEventListener('pointerenter', () => this.setFact('hovered', true));
    this.addEventListener('pointerleave', () => this.setFact('hovered', false));
    this.addEventListener('focusin', () => this.setFact('focused', true));
    this.addEventListener('focusout', () => this.setFact('focused', false));
  }

  private stopMessages: (() => void) | undefined;

  /** Locale used for texts and formats. */
  private get effectiveLocale(): string {
    return this.locale || this.localize.locale;
  }

  /** A built-in text in the effective locale (pseudo-localised in test mode). */
  private t(key: string, values?: Record<string, string | number>): string {
    const locale = this.effectiveLocale;
    const text = iconButtonMessages.format(key, locale, values);
    return this.pseudoLocale
      ? pseudoLocalize(text, !iconButtonMessages.has(key, locale))
      : text;
  }

  private get badgeText(): string {
    const raw = String(this.badge ?? '').trim();
    if (!raw || raw === 'dot') return raw;
    const value = Number(raw);
    if (
      !Number.isFinite(value) ||
      (!this.badgeFormat && !this.numberingSystem && !this.locale)
    )
      return raw;
    return formatIconButtonNumber(value, {
      locale: this.effectiveLocale,
      numberingSystem: this.numberingSystem,
      format: this.badgeFormat,
      currency: this.currency,
      unit: this.unit,
    });
  }

  private facts = { hovered: false, focused: false };
  private shownStates = '';
  private slotWatch: MutationObserver | undefined;

  private setFact(name: 'hovered' | 'focused', on: boolean): void {
    this.facts[name] = on;
    this.syncStates();
  }

  /** Mirrors hovered/selected/focused/disabled/loading/empty to `:state()` and `data-state`. */
  private syncStates(): void {
    const names = iconButtonStateNames({
      ...this.facts,
      active: this.active,
      toggle: this.toggle,
      disabled: this.hardDisabled,
      loading: this.busy,
      hasIcon: Boolean(this.icon || this.image || this.hasSlotted),
      hasLabel: Boolean(this.label && (this.showLabel || this.hasSlotted)),
    });
    const key = names.join(' ');
    if (key === this.shownStates) return;
    this.shownStates = key;
    const set = this.internals?.states;
    for (const name of WAR_ICON_BUTTON_STATES) {
      try {
        if (names.includes(name)) set?.add(name);
        else set?.delete(name);
      } catch {
        /* CustomStateSet unsupported */
      }
    }
    if (key) this.setAttribute('data-state', key);
    else this.removeAttribute('data-state');
  }

  /** Read-only icon state. */
  get iconState(): WarIconState {
    return this.view.state;
  }

  get form(): HTMLFormElement | null {
    if (this.internals) return this.internals.form;
    const id = this.getAttribute('form');
    const owner = id
      ? this.ownerDocument.getElementById(id)
      : this.closest('form');
    return owner instanceof HTMLFormElement ? owner : null;
  }

  formDisabledCallback(disabled: boolean): void {
    this.disabledByForm = disabled;
  }

  /** Replays the animation preset once. Returns `false` when there is none or motion is reduced. */
  play(): boolean {
    if (this.animation === 'none' || this.prefersReducedMotion()) return false;
    this.animationRun++;
    this.requestUpdate();
    return true;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.watchWidth();
    this.watchVisibility();
    this.wireBehaviour();
    this.restoreToggle();
    this.watchResponsive();
    this.stopMessages?.();
    this.stopMessages = onIconButtonMessages(() => this.requestUpdate());
    this.slotWatch?.disconnect();
    if (typeof MutationObserver !== 'undefined') {
      this.slotWatch = new MutationObserver(() => this.requestUpdate());
      this.slotWatch.observe(this, { childList: true });
    }
  }

  override disconnectedCallback(): void {
    this.stopMessages?.();
    this.slotWatch?.disconnect();
    super.disconnectedCallback();
  }

  private prefersReducedMotion(): boolean {
    if (this.motion === 'reduce') return true;
    if (this.motion === 'full') return false;
    return (
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      )?.matches === true
    );
  }

  private watchWidth(): void {
    this.stopWidth?.();
    this.stopWidth = undefined;
    const min = this.labelMinWidthPx;
    const query =
      min !== undefined && Number.isFinite(min) && min > 0
        ? this.ownerDocument.defaultView?.matchMedia?.(`(min-width: ${min}px)`)
        : undefined;
    if (!query || !this.isConnected) {
      this.labelNarrow = false;
      return;
    }
    const sync = (): void => {
      this.labelNarrow = !query.matches;
    };
    sync();
    query.addEventListener('change', sync);
    const stop = (): void => {
      query.removeEventListener('change', sync);
      this.disposables.delete(stop);
    };
    this.disposables.add(stop);
    this.stopWidth = stop;
  }

  private watchVisibility(): void {
    this.stopVisible?.();
    this.stopVisible = undefined;
    if (!this.lazy || this.visible || !this.isConnected) return;
    const View = this.ownerDocument.defaultView?.IntersectionObserver;
    if (!View) {
      this.visible = true;
      return;
    }
    const observer = new View((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        this.visible = true;
        stop();
      }
    });
    const stop = (): void => {
      observer.disconnect();
      this.disposables.delete(stop);
    };
    observer.observe(this);
    this.disposables.add(stop);
    this.stopVisible = stop;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('size')) this.size = enumOr(this.size, WAR_SIZES, 'md');
    if (changed.has('shape'))
      this.shape = enumOr(this.shape, WAR_SHAPES, 'rounded');
    if (changed.has('mirror'))
      this.mirror = enumOr(this.mirror, MIRRORS, 'auto');
    if (changed.has('type')) this.type = enumOr(this.type, TYPES, 'button');
    if (changed.has('animation'))
      this.animation = enumOr(this.animation, WAR_ICON_ANIMATIONS, 'none');
    if (changed.has('labelPosition')) {
      this.labelPosition = enumOr(this.labelPosition, LABEL_POSITIONS, 'end');
    }
    if (changed.has('tone') && this.tone !== undefined) {
      this.tone = enumOr(this.tone, WAR_TONES, undefined);
    }
    if (changed.has('appearance') && this.appearance !== undefined) {
      this.appearance = enumOr(this.appearance, WAR_APPEARANCES, undefined);
    }
    if (changed.has('labelMinWidthPx') && this.hasUpdated) this.watchWidth();
    if (changed.has('lazy') && this.hasUpdated) this.watchVisibility();
    if (changed.has('image')) this.imageFailed = false;
    if (
      this.hasUpdated &&
      (changed.has('active') ||
        changed.has('icon') ||
        changed.has('activeIcon')) &&
      this.animation !== 'none' &&
      !this.prefersReducedMotion()
    ) {
      this.animationRun++;
    }
    this.refreshIcon();
  }

  protected override firstUpdated(): void {
    this.syncSlotted();
    if (this.pendingFocus) this.focus(this.pendingFocus);
    if (this.pendingClick) this.click();
    this.pendingFocus = undefined;
    this.pendingClick = false;
  }

  protected override updated(changed: PropertyValues<this>): void {
    const error = this.pendingError;
    this.pendingError = undefined;
    if (error) this.emit('icon-button-error', error);
    if (changed.has('label') || changed.has('image')) this.warnWithoutLabel();
    this.trackChanges(changed);
    if (changed.has('fontScale')) {
      const scale = Number(this.fontScale);
      if (Number.isFinite(scale) && scale >= 0.5 && scale <= 3)
        this.style.setProperty('--war-icon-button-font-scale', String(scale));
      else this.style.removeProperty('--war-icon-button-font-scale');
    }
    if (changed.has('lineHeight')) {
      const lh = Number(this.lineHeight);
      if (Number.isFinite(lh) && lh >= 0.8 && lh <= 4)
        this.style.setProperty('--war-icon-button-line-height', String(lh));
      else this.style.removeProperty('--war-icon-button-line-height');
    }
    if (changed.has('locale')) {
      void iconButtonMessages
        .load(this.effectiveLocale)
        .then(() => this.requestUpdate());
      if (changed.get('locale') !== undefined || this.locale)
        this.emit('icon-button-localechange', {
          locale: this.effectiveLocale,
          dir: this.rtl ? 'rtl' : 'ltr',
        });
    }
    this.syncStates();
    if (changed.has('shortcut') && this.shortcut !== this.syncedShortcut)
      this.syncShortcut();
  }

  /** Records what changed (for `describeChanges`) and announces it in verbose mode, merging bursts into one message. */
  private trackChanges(changed: PropertyValues<this>): void {
    if (!this.hasUpdated) return;
    const t = (key: string): string => this.t(key);
    const notes: string[] = [];
    if (
      changed.has('active') &&
      this.toggle &&
      changed.get('active') !== undefined
    )
      notes.push(
        t(this.active ? 'iconButtonStatePressed' : 'iconButtonStateNotPressed'),
      );
    if (changed.has('loading') && this.loading)
      notes.push(t('iconButtonStateBusy'));
    if (changed.has('disabled') && this.disabled)
      notes.push(t('iconButtonStateDisabled'));
    if (!notes.length) return;
    this.changeLog.push(...notes);
    if (this.changeLog.length > 20)
      this.changeLog.splice(0, this.changeLog.length - 20);
    if (this.verbosity === 'verbose') this.say(notes.join(', '));
  }

  /** Queues a polite message; a burst within 150 ms is spoken once. */
  private say(text: string): void {
    if (this.verbosity === 'off') return;
    this.burst.push(text);
    this.timer(
      'burst',
      () => {
        this.liveText = mergeBurst(this.burst);
        this.burst = [];
      },
      150,
    );
  }

  /** The state of the button as readable text: label, pressed or busy state, reason, position and tooltip. */
  describe(): string {
    const t = (key: string, values?: Record<string, string | number>): string =>
      this.t(key, values);
    return joinParts([
      String(this.label ?? ''),
      this.toggle &&
        t(this.active ? 'iconButtonStatePressed' : 'iconButtonStateNotPressed'),
      this.busy && t('iconButtonStateBusy'),
      this.hardDisabled &&
        (String(this.disabledReason ?? '') || t('iconButtonStateDisabled')),
      this.itemPosition && this.itemCount
        ? t('iconButtonPosition', {
            position: this.itemPosition,
            size: this.itemCount,
          })
        : undefined,
      String(this.tooltip ?? ''),
      String(this.description ?? ''),
    ]);
  }

  /** Summary of what changed since the last request, for users who cannot see the transition. */
  describeChanges(): string {
    const label = String(this.label ?? '');
    const summary = this.changeLog.length
      ? this.t('iconButtonChanges', {
          label,
          changes: this.changeLog.join(', '),
        })
      : this.t('iconButtonNoChanges', { label });
    this.changeLog = [];
    this.emit('icon-button-change-summary', { summary });
    return summary;
  }

  private warnWithoutLabel(): void {
    if (!String(this.label ?? '').trim()) {
      devWarn(
        'war-icon-button',
        'requires a label: it is the accessible name of an icon-only button.',
        WarIconButton.development || isDevMode(),
      );
    }
  }

  private get effectiveSpec(): string {
    const active = String(this.activeIcon ?? '').trim();
    return this.active && active ? active : String(this.icon ?? '').trim();
  }

  private get effectiveFilled(): boolean {
    return (
      this.filled || (this.active && !String(this.activeIcon ?? '').trim())
    );
  }

  private refreshIcon(): void {
    const spec = this.effectiveSpec;
    const waiting = this.lazy && !this.visible;
    const set = this.iconSet || DEFAULT_ICON_SET;
    const key = [spec, set, this.effectiveFilled, waiting].join('\0');
    if (key === this.requestKey) return;
    this.requestKey = key;
    const token = ++this.token;
    if (!spec) {
      this.view = { state: 'idle' };
      return;
    }
    if (waiting) {
      this.view = { state: 'loading' };
      return;
    }
    if (spec.startsWith('<')) {
      const node = sanitizeSvg(spec, this.ownerDocument);
      this.view = node ? { state: 'ready', node } : this.fail('invalid', spec);
      return;
    }
    if (/^(https?:|data:|\/|\.\.?\/|\/\/)/i.test(spec) || /[./]/.test(spec)) {
      const url = safeIconUrl(spec);
      this.view = url ? { state: 'ready', url } : this.fail('invalid', spec);
      return;
    }
    if (spec.split(':').length > 2) {
      this.view = this.fail('invalid', spec);
      return;
    }
    const [setName, name] = spec.includes(':') ? spec.split(':') : [set, spec];
    if (!isIconName(setName) || !isIconName(name)) {
      this.view = this.fail('invalid', spec);
      return;
    }
    const result = resolveWarIcon(setName, name, this.effectiveFilled);
    if (result instanceof Promise) {
      this.view = { state: 'loading' };
      result.then(
        (lookup) => {
          if (token === this.token) this.view = this.viewOf(lookup, spec);
        },
        () => {
          if (token === this.token) this.view = this.fail('load-failed', spec);
        },
      );
    } else {
      this.view = this.viewOf(result, spec);
    }
  }

  private viewOf(lookup: WarIconLookup, spec: string): IconView {
    const icon: WarResolvedIcon | undefined = lookup.icon;
    if (!icon)
      return this.fail(lookup.failed ? 'load-failed' : 'not-found', spec);
    if (lookup.pairMissing) {
      devWarn(
        'war-icon-button',
        `no filled pair for "${spec}"; showing the outlined icon.`,
        WarIconButton.development || isDevMode(),
      );
    }
    if (icon.kind === 'font') {
      return {
        state: 'ready',
        font: icon.className,
        owner: icon.owner,
        ...(icon.css ? { css: icon.css } : {}),
      };
    }
    if (icon.kind === 'sprite') {
      const sprite = this.spriteHref(icon.href, icon.id);
      return sprite ? { state: 'ready', sprite } : this.fail('invalid', spec);
    }
    const node = sanitizeSvg(icon.markup, this.ownerDocument);
    return node ? { state: 'ready', node } : this.fail('invalid', spec);
  }

  private spriteHref(href: string, id: string): string | undefined {
    const base = safeIconUrl(href)?.split('#')[0];
    if (!base || /^data:/i.test(base)) return undefined;
    // Only same-origin sprite files are used; anything else is refused.
    try {
      const view = this.ownerDocument.defaultView;
      const origin = new URL(base, this.ownerDocument.baseURI).origin;
      if (!view || origin !== view.location.origin) return undefined;
    } catch {
      return undefined;
    }
    return `${base}#${id}`;
  }

  private fail(reason: WarIconErrorReason, icon: string): IconView {
    this.pendingError = { reason, icon };
    this.requestUpdate();
    return { state: 'fallback' };
  }

  private syncSlotted(): void {
    const slot =
      this.renderRoot.querySelector<HTMLSlotElement>('slot:not([name])');
    const nodes = slot?.assignedNodes({ flatten: true }) ?? [];
    this.hasSlotted = nodes.some(
      (node) =>
        node.nodeType === 1 ||
        (node.nodeType === 3 && !!node.textContent?.trim()),
    );
  }

  private get rtl(): boolean {
    const own = this.closest('[dir]')?.getAttribute('dir');
    if (this.pseudoLocale) return true;
    if (own === 'rtl' || own === 'ltr') return own === 'rtl';
    return this.locale
      ? iconButtonLocaleDirection(this.locale) === 'rtl'
      : this.localize.direction === 'rtl';
  }

  private get mirrored(): boolean {
    if (this.mirror === 'never' || !this.rtl) return false;
    if (this.mirror === 'always') return true;
    const spec = this.effectiveSpec;
    const base = (spec.split(':').at(-1) ?? '').replace(/-filled$/, '');
    return !spec.startsWith('<') && WAR_MIRRORED_ICONS.has(base);
  }

  private get hardDisabled(): boolean {
    return this.disabled || this.disabledByForm;
  }

  private get nativeBase(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('[part=base]') ?? null;
  }

  /** Focuses the inner control; before the first render the call is queued. */
  override focus(options?: FocusOptions): void {
    const base = this.nativeBase;
    if (base) base.focus(options);
    else this.pendingFocus = options ?? {};
  }

  /** Activates the button like a user click (ignored while disabled or busy); queued before the first render. */
  override click(): void {
    if (this.hardDisabled || this.busy) return;
    const base = this.nativeBase;
    if (base) base.click();
    else this.pendingClick = true;
  }

  private storage(): Storage | undefined {
    try {
      const view = this.ownerDocument.defaultView;
      return this.persistStorage === 'session'
        ? view?.sessionStorage
        : view?.localStorage;
    } catch {
      return undefined;
    }
  }

  private saveToggle(active: boolean): void {
    const key = this.persistKey;
    if (!key) return;
    try {
      this.storage()?.setItem(`war-icon-button:${key}`, String(active));
    } catch {
      /* storage is optional */
    }
  }

  private restoreToggle(): void {
    const key = this.persistKey;
    if (!key || !this.toggle || this.controlled) return;
    try {
      const raw = this.storage()?.getItem(`war-icon-button:${key}`);
      if (raw === 'true' || raw === 'false') this.active = raw === 'true';
    } catch {
      /* storage is optional */
    }
  }

  /** Applies `responsive` rules such as "480:sm,320:hidden" (max viewport width : size or hidden). */
  private watchResponsive(): void {
    const view = this.ownerDocument.defaultView;
    const rules = parseResponsive(this.responsive);
    if (!view?.matchMedia || !rules.length) {
      this.removeAttribute('data-responsive-size');
      this.removeAttribute('data-responsive-hidden');
      return;
    }
    const lists = rules.map((r) => ({
      r,
      mq: view.matchMedia(`(max-width: ${r.max}px)`),
    }));
    const apply = (): void => {
      const hit = lists
        .filter((l) => l.mq.matches)
        .sort((a, b) => a.r.max - b.r.max)[0];
      this.toggleAttribute('data-responsive-hidden', hit?.r.value === 'hidden');
      if (hit && hit.r.value !== 'hidden')
        this.setAttribute('data-responsive-size', hit.r.value);
      else this.removeAttribute('data-responsive-size');
    };
    for (const l of lists) l.mq.addEventListener('change', apply);
    apply();
    this.disposables.add(() => {
      for (const l of lists) l.mq.removeEventListener('change', apply);
    });
  }

  private get busy(): boolean {
    return this.loading || this.pending;
  }

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.hardDisabled || this.busy || this.suppressClick) {
      this.suppressClick = false;
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    const throttle = toMs(this.throttle);
    if (throttle && Date.now() - this.lastClick < throttle) {
      event.preventDefault();
      return;
    }
    if (this.menu) {
      event.preventDefault();
      this.menuOpen = !this.menuOpen;
      this.emit('icon-button-menu-toggle', { open: this.menuOpen });
      return;
    }
    const message = String(this.confirm ?? '').trim();
    if (message && !this.confirming) {
      event.preventDefault();
      this.confirming = true;
      this.emit('icon-button-confirm-request', { message });
      this.timer(
        'confirm',
        () => this.cancelConfirm(),
        toMs(this.confirmTimeout) || 4000,
      );
      return;
    }
    this.cancelConfirm();
    const debounce = toMs(this.debounce);
    if (debounce && this.href === undefined) {
      event.preventDefault();
      this.timer('debounce', () => this.perform(), debounce);
      return;
    }
    this.perform(event);
  };

  private cancelConfirm(): void {
    this.timer('confirm');
    if (this.confirming) {
      this.confirming = false;
      this.emit('icon-button-confirm-cancel', {});
    }
  }

  private timer(name: string, run?: () => void, ms = 0): void {
    clearTimeout(this.timers[name]);
    this.timers[name] = run ? setTimeout(run, ms) : undefined;
  }

  /** Runs the click effects once guards (disabled, busy, throttle, confirm, debounce) have passed. */
  private perform(event?: MouseEvent): void {
    this.lastClick = Date.now();
    if (
      !this.emit('icon-button-click', { type: this.type }, { cancelable: true })
    ) {
      event?.preventDefault();
      return;
    }
    if (this.toggle) {
      const next = !this.active;
      if (!this.controlled) this.active = next;
      this.emit('icon-button-toggle', { active: next });
      if (!this.controlled) this.saveToggle(next);
    }
    this.emit('icon-button-use', {
      kind: this.toggle ? 'toggle' : 'click',
      label: String(this.label ?? ''),
      icon: String(this.icon ?? ''),
      active: this.toggle ? this.active : undefined,
      at: Date.now(),
    });
    this.runAction();
    if (this.href !== undefined) return;
    const form = this.form;
    if (!form) return;
    if (this.type === 'reset') form.reset();
    if (this.type !== 'submit') return;
    const submitter = this.ownerDocument.createElement('button');
    submitter.hidden = true;
    submitter.type = 'submit';
    submitter.name = this.name;
    submitter.value = this.value;
    form.append(submitter);
    try {
      form.requestSubmit(submitter);
    } finally {
      submitter.remove();
    }
  }

  private runAction(): void {
    const run = this.action;
    if (typeof run !== 'function') return;
    let result: unknown;
    try {
      result = run();
    } catch (error) {
      this.failAction(error);
      return;
    }
    if (result && typeof (result as Promise<unknown>).then === 'function') {
      this.pending = true;
      (result as Promise<unknown>).then(
        () => {
          this.pending = false;
          this.flash('success');
        },
        (error: unknown) => {
          this.pending = false;
          this.failAction(error);
        },
      );
    } else this.flash('success');
  }

  private failAction(error: unknown): void {
    this.emit('icon-button-action-error', { error });
    this.flash('error');
  }

  /** Shows a check or cross in place of the icon for `feedback-duration` ms (default 1500). */
  flash(kind: 'success' | 'error'): void {
    this.feedback = kind;
    this.emit('icon-button-feedback', { kind });
    this.timer(
      'feedback',
      () => {
        this.feedback = undefined;
      },
      toMs(this.feedbackDuration, 10_000) || 1500,
    );
  }

  /** Attaches the host-level listeners for long press, secondary actions, Escape and shortcuts. */
  private wireBehaviour(): void {
    const stopPress = (): void => {
      this.timer('press');
      clearInterval(this.timers['repeat']);
      this.timers['repeat'] = undefined;
    };
    const down = (event: Event): void => {
      this.suppressClick = false;
      const ms = toMs(this.longPress);
      if (!ms || this.hardDisabled || this.busy) return;
      if ((event as PointerEvent).button > 0) return;
      stopPress();
      this.repeatCount = 0;
      this.timer(
        'press',
        () => {
          this.suppressClick = true;
          this.emit('icon-button-longpress', {});
          if (this.secondary && !toMs(this.repeat))
            this.emit('icon-button-secondary', { kind: 'long-press' });
          const every = toMs(this.repeat);
          if (every)
            this.timers['repeat'] = setInterval(
              () =>
                this.emit('icon-button-repeat', { count: ++this.repeatCount }),
              Math.max(every, 20),
            );
        },
        ms,
      );
    };
    const dbl = (): void => {
      if (this.secondary && !this.hardDisabled)
        this.emit('icon-button-secondary', { kind: 'double-click' });
    };
    const ctx = (event: Event): void => {
      if (!this.secondary || this.hardDisabled) return;
      event.preventDefault();
      this.emit('icon-button-secondary', { kind: 'context' });
    };
    const key = (event: KeyboardEvent): void => {
      if (
        this.secondary &&
        !this.hardDisabled &&
        (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10'))
      ) {
        event.preventDefault();
        this.emit('icon-button-secondary', { kind: 'keyboard' });
        return;
      }
      if (
        toMs(this.longPress) &&
        !this.hardDisabled &&
        event.altKey &&
        event.key === 'Enter'
      ) {
        event.preventDefault();
        this.emit('icon-button-longpress', { source: 'keyboard' });
        return;
      }
      if (event.key !== 'Escape') return;
      this.tipDismissed = true;
      this.cancelConfirm();
      if (this.menuOpen) this.menuOpen = false;
    };
    const enter = (): void => {
      this.tipOpen = true;
      this.tipDismissed = false;
    };
    const leave = (): void => {
      this.tipOpen = false;
      this.tipDismissed = false;
    };
    const focusIn = (): void => {
      this.hadFocus = true;
      enter();
    };
    const focusOut = (): void => {
      this.hadFocus = false;
      leave();
    };
    this.addEventListener('mouseenter', enter);
    this.addEventListener('mouseleave', leave);
    this.addEventListener('focusin', focusIn);
    this.addEventListener('focusout', focusOut);
    const out = (): void => this.cancelConfirm();
    const doc = this.ownerDocument;
    const outside = (event: Event): void => {
      if (this.menuOpen && !event.composedPath().includes(this))
        this.menuOpen = false;
    };
    const onShortcut = (event: KeyboardEvent): void => {
      const parsed = parseShortcut(this.shortcut);
      if (!parsed || !matchesShortcut(event, parsed)) return;
      const owners = this.shortcutOwners;
      if (owners && owners[0] !== this) return;
      const target = event.target as HTMLElement | null;
      const typing =
        !!target?.closest?.(
          'input,textarea,select,[contenteditable=""],[contenteditable="true"]',
        ) && !(parsed.ctrl || parsed.meta || parsed.alt);
      if (typing || this.hardDisabled || this.busy) return;
      event.preventDefault();
      (
        this.shadowRoot?.querySelector('[part=base]') as HTMLElement | null
      )?.click();
    };
    this.addEventListener('pointerdown', down);
    for (const name of ['pointerup', 'pointercancel', 'pointerleave'])
      this.addEventListener(name, stopPress);
    this.addEventListener('dblclick', dbl);
    this.addEventListener('contextmenu', ctx);
    this.addEventListener('keydown', key);
    this.addEventListener('focusout', out);
    doc.addEventListener('click', outside, true);
    doc.addEventListener('keydown', onShortcut);
    this.syncShortcut();
    this.disposables.add(() => {
      stopPress();
      this.shortcutRelease?.();
      this.shortcutRelease = undefined;
      for (const name of ['press', 'confirm', 'debounce', 'feedback'])
        this.timer(name);
      this.removeEventListener('pointerdown', down);
      for (const name of ['pointerup', 'pointercancel', 'pointerleave'])
        this.removeEventListener(name, stopPress);
      this.removeEventListener('dblclick', dbl);
      this.removeEventListener('contextmenu', ctx);
      this.removeEventListener('keydown', key);
      this.removeEventListener('mouseenter', enter);
      this.removeEventListener('mouseleave', leave);
      this.removeEventListener('focusin', focusIn);
      this.removeEventListener('focusout', focusOut);
      this.timer('burst');
      if (this.hadFocus && this.focusFallback) {
        try {
          doc.querySelector<HTMLElement>(this.focusFallback)?.focus();
        } catch {
          /* an invalid selector keeps focus where the browser puts it */
        }
      }
      this.removeEventListener('focusout', out);
      doc.removeEventListener('click', outside, true);
      doc.removeEventListener('keydown', onShortcut);
    });
  }

  private shortcutOwners: readonly object[] | undefined;
  private syncedShortcut: string | undefined;

  /** Claims the shortcut and reports `icon-button-shortcut-conflict` when another button holds it. */
  private syncShortcut(): void {
    this.shortcutRelease?.();
    this.shortcutRelease = undefined;
    this.shortcutOwners = undefined;
    this.syncedShortcut = this.shortcut;
    const parsed = parseShortcut(this.shortcut);
    if (this.shortcut && !parsed) {
      this.emit('icon-button-shortcut-conflict', {
        shortcut: this.shortcut,
        reason: 'invalid',
      });
      return;
    }
    if (!parsed) return;
    const claim = claimShortcut(this.ownerDocument, shortcutId(parsed), this);
    this.shortcutOwners = claim.owners;
    this.shortcutRelease = claim.release;
    if (claim.owners.length > 1)
      this.emit('icon-button-shortcut-conflict', {
        shortcut: this.shortcut,
        reason: 'duplicate',
      });
  }

  private renderGlyph(): unknown {
    const view = this.view;
    if (view.state === 'fallback') {
      this.missingNode ??= sanitizeSvg(MISSING_ICON, this.ownerDocument);
      return this.missingNode ?? nothing;
    }
    if (view.state !== 'ready') return nothing;
    if ('node' in view) return view.node;
    if ('font' in view) {
      this.adoptCss(view.owner, view.css);
      return html`<span class="glyph ${view.font}" aria-hidden="true"></span>`;
    }
    if ('sprite' in view) {
      return svg`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href=${view.sprite}></use></svg>`;
    }
    return html`<img
      src=${view.url}
      alt=""
      decoding="async"
      referrerpolicy="no-referrer"
      @error=${this.handleIconError}
    />`;
  }

  private adoptCss(owner: object, css: string | undefined): void {
    if (!css || typeof CSSStyleSheet === 'undefined') return;
    let sheet = FONT_SHEETS.get(owner);
    if (!sheet) {
      try {
        sheet = new CSSStyleSheet();
        sheet.replaceSync(css);
      } catch {
        return;
      }
      FONT_SHEETS.set(owner, sheet);
    }
    const root = this.renderRoot as ShadowRoot;
    if (!root.adoptedStyleSheets || this.fontSheet === sheet) return;
    const rest = root.adoptedStyleSheets.filter((x) => x !== this.fontSheet);
    root.adoptedStyleSheets = [...rest, sheet];
    this.fontSheet = sheet;
  }

  private readonly handleIconError = (): void => {
    this.view = this.fail('load-failed', this.effectiveSpec);
  };

  private readonly handleImageError = (): void => {
    this.imageFailed = true;
    this.pendingError = { reason: 'load-failed', icon: this.image ?? '' };
  };

  private renderIcon(): TemplateResult {
    const image =
      this.image && !this.imageFailed ? safeIconUrl(this.image) : undefined;
    const color = parseIconColor(this.color);
    const animating = this.animationRun > 0 && this.animation !== 'none';
    const content = image
      ? html`<img
          class="image"
          src=${image}
          alt=""
          decoding="async"
          referrerpolicy="no-referrer"
          @error=${this.handleImageError}
        />`
      : html`<slot @slotchange=${() => this.syncSlotted()}></slot
          >${this.hasSlotted ? nothing : this.renderGlyph()}`;
    return html`${keyed(
      this.animationRun,
      html`<span
        part="icon"
        data-state=${this.view.state}
        ?data-mirrored=${this.mirrored}
        data-animation=${ifDefined(animating ? this.animation : undefined)}
        style=${styleMap({ '--war-icon-button-icon-color': color })}
        >${content}</span
      >`,
    )}`;
  }

  private renderOverlays(
    badge: string,
    progress: number | undefined,
  ): TemplateResult {
    return html`${
      progress === undefined
        ? nothing
        : html`<span
            part="ring"
            aria-hidden="true"
            style="--_progress:${progress}"
          ></span>`
    }${
      badge
        ? html`<span
            part="badge"
            aria-hidden="true"
            ?data-dot=${badge === 'dot'}
            >${badge === 'dot' ? '' : this.badgeText}</span
          >`
        : nothing
    }`;
  }

  override render() {
    const label = String(this.label ?? '').trim();
    const baseStyle = styleMap({
      background: safeBackground(this.background),
      '--war-icon-button-icon-size': parseIconSize(this.iconSize),
    });
    const textVisible = this.showLabel && !!label && !this.labelNarrow;
    const badge = String(this.badge ?? '').trim();
    const spoken =
      badge && badge !== 'dot' && label ? `${label}, ${this.badgeText}` : label;
    const tip = String(this.tooltip ?? '').trim();
    const shortcutText = String(this.shortcut ?? '').trim();
    const baseTitle = tip
      ? undefined
      : !textVisible && label
        ? label
        : undefined;
    const common = {
      'aria-label': spoken || undefined,
      title:
        (this.hardDisabled && String(this.disabledReason ?? '').trim()) ||
        (shortcutText && baseTitle
          ? `${baseTitle} (${shortcutText})`
          : baseTitle),
    };
    const progress = Number.isFinite(this.progress)
      ? clamp(Number(this.progress), 0, 100)
      : undefined;
    const extras = html`${
      this.indicator && this.active
        ? html`<span
            part="indicator"
            data-style=${this.indicator === 'fill' ? 'fill' : 'bar'}
            aria-hidden="true"
          ></span>`
        : nothing
    }`;
    const stateKind = this.busy
      ? 'loading'
      : this.feedback
        ? this.feedback
        : undefined;
    const reason = this.hardDisabled
      ? String(this.disabledReason ?? '').trim()
      : '';
    const confirmText = this.confirming
      ? String(this.confirm ?? '').trim()
      : '';
    const live =
      confirmText ||
      (this.feedback === 'success'
        ? this.t('iconButtonDone')
        : this.feedback === 'error'
          ? this.t('iconButtonFailed')
          : this.liveText);
    const tipText = String(this.tooltip ?? '').trim();
    const tipVisible = !!tipText && this.tipOpen && !this.tipDismissed;
    const describedBy =
      [
        reason ? 'reason' : '',
        tipText ? 'tip' : '',
        this.description || this.itemCount || this.toggle ? 'desc' : '',
      ]
        .filter(Boolean)
        .join(' ') || undefined;
    const extra = joinParts([
      this.toggle &&
        this.t(
          this.active ? 'iconButtonStatePressed' : 'iconButtonStateNotPressed',
        ),
      this.itemPosition && this.itemCount
        ? this.t('iconButtonPosition', {
            position: this.itemPosition,
            size: this.itemCount,
          })
        : undefined,
      String(this.description ?? ''),
    ]);
    const a11y = html`<span id="desc" class="sr">${extra}</span>${
        tipText || this.querySelector(':scope > [slot="tooltip"]')
          ? html`<span id="tip" part="tip" role="tooltip" ?hidden=${!tipVisible}
              ><slot name="tooltip">${tipText}</slot></span
            >`
          : nothing
      }${
        this.textAlt
          ? html`<span
              part="text-alt"
              class=${this.textAlt === 'sr' ? 'sr' : ''}
              >${this.describe()}</span
            >`
          : nothing
      }`;
    const stateGlyph = stateKind
      ? html`<span part="state" data-kind=${stateKind} aria-hidden="true"
          >${stateKind === 'success' ? '\u2713' : stateKind === 'error' ? '\u2717' : nothing}</span
        >`
      : nothing;
    const contents = html`${extras}${this.renderIcon()}${stateGlyph}${this.menu ? html`<span part="caret" aria-hidden="true"></span>` : nothing}${
      textVisible
        ? html`<span
            part="label"
            data-bidi=${ifDefined(this.bidi === 'none' ? undefined : this.bidi)}
            >${this.pseudoLocale ? pseudoLocalize(label) : label}</span
          >`
        : nothing
    }${
      !(this.icon || this.image || this.hasSlotted || label) &&
      this.querySelector(':scope > [slot="empty"]')
        ? html`<slot name="empty"></slot>`
        : nothing
    }`;
    const position = textVisible ? this.labelPosition : undefined;
    if (this.href !== undefined) {
      const href = this.hardDisabled ? undefined : safeHref(this.href);
      return html`<a
          part="base"
          href=${ifDefined(href)}
          target=${ifDefined(this.target)}
          rel=${ifDefined(this.rel ?? (this.target === '_blank' ? 'noopener' : undefined))}
          role=${ifDefined(href === undefined ? 'link' : undefined)}
          tabindex=${ifDefined(this.hardDisabled || this.tabStop === 'none' ? -1 : undefined)}
          aria-disabled=${String(this.hardDisabled)}
          aria-busy=${ifDefined(this.busy ? 'true' : undefined)}
          aria-describedby=${ifDefined(describedBy)}
          data-state=${ifDefined(stateKind)}
          aria-label=${ifDefined(common['aria-label'])}
          title=${ifDefined(common.title)}
          data-label=${ifDefined(position)}
          style=${baseStyle}
          @click=${this.handleClick}
          >${contents}</a
        >${this.renderOverlays(badge, progress)}${a11y}`;
    }
    return html`<button
        part="base"
        type="button"
        ?disabled=${this.hardDisabled && !this.focusableDisabled && !this.hadFocus}
        aria-disabled=${String(this.hardDisabled)}
        aria-busy=${ifDefined(this.busy ? 'true' : undefined)}
        aria-describedby=${ifDefined(describedBy)}
        aria-keyshortcuts=${ifDefined(shortcutText || undefined)}
        aria-haspopup=${ifDefined(this.menu ? 'menu' : undefined)}
        aria-expanded=${ifDefined(this.menu ? String(this.menuOpen) : undefined)}
        data-state=${ifDefined(stateKind)}
        data-confirming=${ifDefined(this.confirming ? '' : undefined)}
        tabindex=${ifDefined(this.tabStop === 'none' ? '-1' : undefined)}
        aria-pressed=${ifDefined(this.toggle ? String(this.active) : undefined)}
        aria-label=${ifDefined(common['aria-label'])}
        title=${ifDefined(common.title)}
        data-label=${ifDefined(position)}
        style=${baseStyle}
        @click=${this.handleClick}
      >
        ${contents}</button
      >${this.renderOverlays(badge, progress)}${a11y}${reason ? html`<span id="reason" class="sr">${reason}</span>` : nothing}<span
        part="status"
        class="sr"
        role="status"
        aria-live="polite"
        >${live}</span
      >${this.menu ? html`<div part="menu" role="menu" ?hidden=${!this.menuOpen}><slot name="menu"></slot></div>` : nothing}`;
  }
}

defineWarElement('icon-button', WarIconButton);
