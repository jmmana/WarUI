import {
  css,
  html,
  nothing,
  unsafeCSS,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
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

const BADGE_SIZES = ['sm', 'md', 'lg'] as const;
const BADGE_SHAPES = ['circle', 'rounded', 'pill'] as const;
const BADGE_RIBBONS = [
  'top-start',
  'top-end',
  'bottom-start',
  'bottom-end',
] as const;
const BADGE_RIBBON_STYLES = ['ribbon', 'corner'] as const;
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
 * @attr {string} label - Accessible name read instead of the visible content; keeps visually minimal badges available to assistive technology.
 * @attr {boolean} live - Announce changes politely (`role="status"`). Off by default.
 * @slot - Visible text.
 * @slot icon - Leading icon.
 * @csspart base - Badge container.
 * @csspart status - Status glyph.
 * @csspart icon - Icon wrapper.
 * @csspart label - Text wrapper.
 * @cssprop --war-badge-background - Custom background.
 * @cssprop --war-badge-foreground - Custom text colour.
 * @cssprop --war-badge-border - Custom border colour.
 * @cssprop --war-badge-ring-width - Ring width (default twice the border width).
 * @cssprop --war-badge-ring-color - Ring colour (default the surface colour).
 * @cssprop --war-badge-pulse-duration - Duration of one pulse (default four times `--war-duration-slow`).
 * @cssprop --war-badge-max-inline-size - Width at which the text is truncated.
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
    label: { reflect: true },
    live: { type: Boolean, reflect: true },
    slottedText: { state: true },
    slottedIcon: { state: true },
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
        gap: var(--war-space-xs);
        min-block-size: var(--war-badge-box);
        max-inline-size: 100%;
        padding-inline: var(--war-space-sm);
        padding-block: 0;
        border: var(--war-border-width) solid
          var(--war-badge-border, var(--war-badge-stroke));
        border-radius: var(--war-radius-md);
        background: var(
          --war-badge-background,
          var(--war-badge-custom-fill, var(--war-badge-fill))
        );
        color: var(--war-badge-foreground, var(--war-badge-text));
        font-size: var(--war-badge-font);
        font-weight: var(--war-font-weight-semibold);
        font-variant-numeric: tabular-nums;
        line-height: 1;
        white-space: nowrap;
        box-shadow:
          var(--war-badge-ring-shadow, 0 0 0 0 transparent),
          var(--war-badge-elevation-shadow, 0 0 0 0 transparent);
      }
      [part='base'][data-shape='circle'],
      [part='base'][data-shape='pill'] {
        min-inline-size: var(--war-badge-box);
      }
      [part='base'][data-shape='circle'] {
        padding-inline: 0;
        border-radius: var(--war-radius-full);
      }
      [part='base'][data-shape='pill'] {
        border-radius: var(--war-radius-full);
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
      @media (prefers-reduced-motion: reduce) {
        [part='base'][data-pulse]::after {
          animation: none;
          box-shadow: 0 0 0 var(--war-border-width) var(--war-badge-stroke);
        }
      }
      @media print {
        [part='base'] {
          box-shadow: none;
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
  declare label: string;
  declare live: boolean;
  declare private slottedText: string;
  declare private slottedIcon: boolean;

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
    this.label = '';
    this.live = false;
    this.slottedText = '';
    this.slottedIcon = false;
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

  protected override updated(changed: PropertyValues<this>): void {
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
    const ringValue = String(this.ringColor ?? '').trim();
    const ringColor = isValidColor(ringValue) ? ringValue : undefined;
    const visible = this.visibleText;
    const label = this.label.trim();
    const replaced =
      label !== '' && label.toLowerCase() !== visible.toLowerCase();
    const spokenStatus =
      status !== undefined &&
      !replaced &&
      visible.toLowerCase() !== status;
    const showIcon = this.icon !== '' || this.slottedIcon;
    const styles = {
      '--war-badge-custom-size':
        !keyword && customSize !== undefined ? `${customSize}px` : undefined,
      '--war-badge-custom-value': custom?.value,
      '--war-badge-custom-foreground': this.customForeground,
      '--war-badge-ring-custom': ringColor,
      '--war-badge-pulse-count': this.pulse ? String(this.pulseCount) : undefined,
    };
    return html`<span
      part="base"
      role=${ifDefined(this.live ? 'status' : undefined)}
      title=${ifDefined(visible && !replaced ? visible : undefined)}
      data-variant=${variant}
      data-appearance=${this.appearance}
      data-shape=${this.shape}
      data-elevation=${this.elevation}
      data-custom=${ifDefined(custom?.kind)}
      ?data-custom-size=${!keyword && customSize !== undefined}
      ?data-ring=${this.ring}
      ?data-pulse=${this.pulse}
      style=${styleMap(styles)}
    >
      ${replaced ? html`<span class="sr-only">${label}</span>` : nothing}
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
        ><slot @slotchange=${this.handleSlot}>${this.text.trim() ||
        status ||
        nothing}</slot
        ></span
      >
    </span>`;
  }
}

defineWarElement('badge', WarBadge);
