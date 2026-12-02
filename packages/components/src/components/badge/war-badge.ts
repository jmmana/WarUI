import {
  css,
  html,
  nothing,
  unsafeCSS,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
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
const NUMERIC_TEXT = /^\+?\d[\d.,\s]*[+%kKmM]?$/;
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
    const full =
      hex.length <= 4
        ? [...hex].map((c) => c + c).join('')
        : hex;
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
 * @attr {boolean} live - Announce changes politely (`role="status"`). Off by default.
 * @attr {WarBadgeTheme} theme - `light | dark | auto | high-contrast`. Sets `data-war-theme` on the host so the colour tokens switch in pure CSS (no flicker). `auto` (default) follows the nearest `data-war-theme` region, then the system. Invalid values mean `auto`.
 * @attr {WarBadgeDensity} density - `compact | comfortable | spacious`; changes padding and gap, never the minimum size. Without it the badge inherits the nearest `data-war-density` region.
 * @attr {boolean} selected - Selected state; reflected as `:state(selected)` and spoken.
 * @attr {boolean} disabled - Disabled state; uses the disabled colours and is spoken.
 * @attr {boolean} loading - Loading state; sets `aria-busy`.
 * @slot - Visible text.
 * @slot icon - Leading icon.
 * @slot tooltip - Custom tooltip content shown on hover and focus (Escape dismisses it); replaces the `title` tooltip.
 * @slot empty - Content shown instead of the dot when the badge has no text or icon.
 * @csspart base - Badge container.
 * @csspart status - Status glyph.
 * @csspart icon - Icon wrapper.
 * @csspart label - Text wrapper.
 * @csspart count - Wraps numeric text only (for example `3`, `99+`).
 * @csspart dot - Mark drawn when the badge has no text, icon or empty slot.
 * @csspart tooltip - Tooltip bubble of the `tooltip` slot.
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
    disabled: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    slottedText: { state: true },
    slottedIcon: { state: true },
    slottedTooltip: { state: true },
    slottedEmpty: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: inline-flex;
        max-inline-size: min(100%, var(--war-badge-max-inline-size, 20rem));
        vertical-align: middle;
        --war-badge-box: calc(var(--war-indicator-size-md) + var(--war-space-xs));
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
        gap: var(--war-badge-gap, var(--war-badge-density-gap, var(--war-space-xs)));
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
        font-weight: var(--war-badge-font-weight, var(--war-font-weight-semibold));
        font-variant-numeric: var(--war-badge-numeric, tabular-nums);
        line-height: 1;
        white-space: nowrap;
        box-shadow:
          var(--war-badge-ring-shadow, 0 0 0 0 transparent),
          var(
            --war-badge-shadow,
            var(--war-badge-elevation-shadow, 0 0 0 0 transparent)
          );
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
      ${unsafeCSS(toneRules())}
      [part='base'][data-custom='gradient'],
      [part='base'][data-custom='solid'][data-appearance='filled'] {
        --war-badge-custom-fill: var(--war-badge-custom-value);
        --war-badge-text: var(--war-badge-custom-foreground, var(--war-color-on-primary));
        --war-badge-stroke: transparent;
      }
      [part='base'][data-custom='solid'][data-appearance='soft'] {
        --war-badge-custom-fill: color-mix(
          in srgb,
          var(--war-badge-custom-value) 18%,
          var(--war-color-surface)
        );
        --war-badge-text: var(--war-badge-custom-foreground, var(--war-color-on-surface));
        --war-badge-stroke: transparent;
      }
      [part='base'][data-custom='solid'][data-appearance='outlined'] {
        --war-badge-text: var(--war-badge-custom-foreground, var(--war-badge-custom-value));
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
      :host([placement]:not([ribbon]):not([fixed]):not([standalone]):not([inline])),
      :host([fixed]:not([ribbon]):not([standalone]):not([inline])) {
        position: absolute;
        z-index: var(--war-badge-z-index, var(--war-z-base));
      }
      :host([placement][host='interactive']:not([ribbon]):not([fixed]):not([standalone]):not([inline])) {
        pointer-events: none;
      }
      :host([placement^='top']:not([ribbon]):not([fixed]):not([standalone]):not([inline])) {
        inset-block-start: calc(
          var(--war-badge-edge-y) + var(--war-badge-offset-y, 0px) +
            var(--war-badge-stack)
        );
      }
      :host([placement^='bottom']:not([ribbon]):not([fixed]):not([standalone]):not([inline])) {
        inset-block-end: calc(
          var(--war-badge-edge-y) + var(--war-badge-offset-y, 0px) +
            var(--war-badge-stack)
        );
      }
      :host([placement$='start']:not([ribbon]):not([fixed]):not([standalone]):not([inline])) {
        inset-inline-start: calc(
          var(--war-badge-edge-x) + var(--war-badge-offset-x, 0px)
        );
      }
      :host([placement$='end']:not([ribbon]):not([fixed]):not([standalone]):not([inline])) {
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
      @media (prefers-reduced-motion: reduce) {
        [part='base'][data-pulse]::after {
          animation: none;
          box-shadow: 0 0 0 var(--war-border-width) var(--war-badge-stroke);
        }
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
        [part='base'] {
          border-color: currentColor;
          background: Canvas;
          color: CanvasText;
        }
        [part='base'][data-ring] {
          outline: calc(var(--war-border-width) * 2) solid Canvas;
        }
      }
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
  declare disabled: boolean;
  declare loading: boolean;
  private unbindFlip: (() => void) | undefined;
  private readonly hostVars = new Set<string>();
  private readonly baseVars = new Set<string>();
  private internals: ElementInternals | undefined;
  private themeApplied = false;
  private hovered = false;
  private focused = false;
  declare private slottedText: string;
  declare private slottedIcon: boolean;
  declare private slottedTooltip: boolean;
  declare private slottedEmpty: boolean;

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
    this.slottedText = '';
    this.slottedIcon = false;
    this.slottedTooltip = false;
    this.slottedEmpty = false;
    this.selected = false;
    this.disabled = false;
    this.loading = false;
    try {
      this.internals = this.attachInternals();
    } catch {
      this.internals = undefined;
    }
  }

  private warn(message: string): void {
    devWarn('war-badge', message, WarBadge.development || isDevMode());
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
      this.ribbonStyle = enumOr(this.ribbonStyle, BADGE_RIBBON_STYLES, 'ribbon');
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
      if (changed.has(name) && value != null && parseOffset(value) === undefined) {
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
    if (changed.has('color') && this.color !== undefined && !this.customFill)
      this.warn(`invalid color "${String(this.color)}" ignored.`);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this.syncAnchoring();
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

  private setInteraction(change: { hovered?: boolean; focused?: boolean }): void {
    this.hovered = change.hovered ?? this.hovered;
    this.focused = change.focused ?? this.focused;
    this.syncStates();
  }

  /** True when there is nothing to show: no text, icon or status. */
  private get isEmpty(): boolean {
    return !this.visibleText && this.icon === '' && !this.slottedIcon;
  }

  /** The states that currently apply, in the documented order. */
  get states(): readonly WarBadgeState[] {
    const active: Record<WarBadgeState, boolean> = {
      hovered: this.hovered,
      focused: this.focused,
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
      '--war-badge-ring-custom': isValidColor(ringValue) ? ringValue : undefined,
      '--war-badge-pulse-count': this.pulse ? String(this.pulseCount) : undefined,
    };
    for (const [name, value] of Object.entries(values)) {
      if (value !== undefined) {
        if (base.style.getPropertyValue(name) !== value)
          base.style.setProperty(name, value);
        this.baseVars.add(name);
      } else if (this.baseVars.delete(name)) base.style.removeProperty(name);
    }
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
    for (
      let node = this.parentElement;
      node;
      node = node.parentElement
    ) {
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
    this.syncTheme();
    this.syncBaseVars();
    this.syncStates();
    this.syncAnchoring();
    this.checkContrast();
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
  }

  /** The validated custom colour or gradient, if any. */
  private get customFill():
    | { value: string; kind: 'solid' | 'gradient' }
    | undefined {
    const value = String(this.color ?? '').trim();
    if (isValidColor(value)) return { value, kind: 'solid' };
    if (isValidGradient(value)) return { value, kind: 'gradient' };
    return undefined;
  }

  private get customForeground(): string | undefined {
    const value = String(this.foreground ?? '').trim();
    return isValidColor(value) ? value : undefined;
  }

  private get statusName(): WarBadgeStatus | undefined {
    return this.status && this.status in STATUSES ? this.status : undefined;
  }

  private get visibleText(): string {
    return this.slottedText || this.text.trim() || this.statusName || '';
  }

  /** Advisory contrast check of the custom colour against the text colour. */
  private checkContrast(): void {
    const fill = this.customFill;
    let warning = false;
    if (fill && (fill.kind === 'gradient' || this.appearance === 'filled')) {
      const base = this.renderRoot.querySelector<HTMLElement>('[part=base]');
      const foreground =
        this.customForeground ??
        (base ? this.ownerDocument.defaultView?.getComputedStyle(base).color : undefined);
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

  override render() {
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
      status !== undefined &&
      !replaced &&
      visible.toLowerCase() !== status;
    const showIcon = this.icon !== '' || this.slottedIcon;
    const empty = this.isEmpty;
    const text = this.slottedText || this.text.trim() || status || '';
    const numeric = NUMERIC_TEXT.test(text);
    const stateText = [this.selected ? 'selected' : '', this.disabled ? 'disabled' : '']
      .filter(Boolean)
      .join(', ');
    return html`<span
      part="base"
      role=${ifDefined(this.live ? 'status' : undefined)}
      title=${ifDefined(
        visible && !replaced && !this.slottedTooltip ? visible : undefined,
      )}
      aria-busy=${ifDefined(this.loading ? 'true' : undefined)}
      aria-describedby=${ifDefined(this.slottedTooltip ? 'tooltip' : undefined)}
      ?data-empty=${empty}
      ?data-selected=${this.selected}
      ?data-disabled=${this.disabled}
      ?data-loading=${this.loading}
      data-variant=${variant}
      data-appearance=${this.appearance}
      data-shape=${this.shape}
      data-elevation=${this.elevation}
      data-custom=${ifDefined(custom?.kind)}
      ?data-custom-size=${!keyword && customSize !== undefined}
      ?data-ring=${this.ring || this.bordered}
      ?data-bordered=${this.bordered}
      ?data-pulse=${this.pulse}
    >
      ${replaced ? html`<span class="sr-only">${label}</span>` : nothing}
      ${stateText ? html`<span class="sr-only">(${stateText}) </span>` : nothing}
      ${spokenStatus && !replaced
        ? html`<span class="sr-only">${status}: </span>`
        : nothing}
      ${definition
        ? html`<span part="status" aria-hidden="true">${definition.glyph}</span>`
        : nothing}
      <span part="icon" aria-hidden="true" ?hidden=${!showIcon}
        ><slot name="icon" @slotchange=${this.handleSlot}>${this.icon}</slot></span
      >
      <span part="label" aria-hidden=${ifDefined(replaced ? 'true' : undefined)}
        ><span part=${ifDefined(numeric ? 'count' : undefined)}
          ><slot @slotchange=${this.handleSlot}>${this.text.trim() ||
          status ||
          nothing}</slot
          ></span
        ></span
      >
      <span part="dot" aria-hidden="true" ?hidden=${!empty || this.slottedEmpty}></span>
      <span part="empty" ?hidden=${!empty || !this.slottedEmpty}
        ><slot name="empty" @slotchange=${this.handleSlot}></slot
      ></span>
      <span
        part="tooltip"
        id="tooltip"
        role="tooltip"
        ?hidden=${!this.slottedTooltip}
        ><slot name="tooltip" @slotchange=${this.handleSlot}></slot
      ></span>
    </span>`;
  }
}

defineWarElement('badge', WarBadge);
