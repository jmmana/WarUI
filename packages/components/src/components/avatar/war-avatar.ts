import {
  css,
  html,
  nothing,
  svg,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { clamp, enumOr } from '../../base/variants.js';
import { isValidColor } from '../badge/war-badge.js';

const AVATAR_SHAPES = ['circle', 'rounded', 'square'] as const;
const AVATAR_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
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
const AVATAR_PLACEHOLDERS = ['silhouette'] as const;
const MIN_CUSTOM_SIZE = 16;
const MAX_CUSTOM_SIZE = 256;
const MAX_ELEVATION = 2;
const DEFAULT_BADGE_MAX = 99;
const MAX_BADGE_MAX = 999;
const MAX_INITIALS = 3;
const MAX_BADGE_TEXT = 3;

/** Status vocabulary: the tone and the non-colour glyph of each status. */
const STATUSES = {
  online: { tone: 'success', glyph: '●' },
  away: { tone: 'warning', glyph: '◐' },
  busy: { tone: 'danger', glyph: '⊘' },
  offline: { tone: 'neutral', glyph: '○' },
} as const;
const STATUS_NAMES = Object.keys(STATUSES) as WarAvatarStatus[];

/** Role marks: the tone, glyph and spoken name of each mark. */
const MARKS = {
  verified: { tone: 'primary', glyph: '✓' },
  staff: { tone: 'neutral', glyph: '★' },
  crown: { tone: 'warning', glyph: '♛' },
} as const;
const MARK_NAMES = Object.keys(MARKS) as WarAvatarMark[];

export type WarAvatarShape = (typeof AVATAR_SHAPES)[number];
export type WarAvatarSize = (typeof AVATAR_SIZES)[number];
export type WarAvatarRing = (typeof AVATAR_RINGS)[number];
export type WarAvatarCorner = (typeof AVATAR_CORNERS)[number];
export type WarAvatarInitialsCase = (typeof AVATAR_CASES)[number];
export type WarAvatarFit = (typeof AVATAR_FITS)[number];
export type WarAvatarPadding = (typeof AVATAR_PADDINGS)[number];
export type WarAvatarPlaceholder = (typeof AVATAR_PLACEHOLDERS)[number];
export type WarAvatarStatus = keyof typeof STATUSES;
export type WarAvatarMark = keyof typeof MARKS;

const isLetterOrDigit = (char: string): boolean => /[\p{L}\p{N}]/u.test(char);

function parseCustomSize(value: unknown): number | undefined {
  const text = typeof value === 'number' ? String(value) : value;
  if (typeof text !== 'string') return undefined;
  const match = /^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/.exec(text);
  if (!match) return undefined;
  return clamp(Number(match[1]), MIN_CUSTOM_SIZE, MAX_CUSTOM_SIZE);
}

/** Applies the casing to initials; `none` keeps the text as written. */
function applyCase(text: string, casing: WarAvatarInitialsCase): string {
  if (casing === 'upper') return text.toLocaleUpperCase();
  if (casing === 'lower') return text.toLocaleLowerCase();
  return text;
}

/**
 * Builds initials from a name: the first letter of the first and last word.
 * Works with any script because it takes whole code points.
 */
export function initialsOf(
  name: unknown,
  casing: WarAvatarInitialsCase = 'upper',
): string {
  if (typeof name !== 'string') return '';
  const letters = name
    .trim()
    .split(/\s+/)
    .map((word) => Array.from(word).find(isLetterOrDigit))
    .filter((char): char is string => char !== undefined);
  if (letters.length === 0) return '';
  const picked =
    letters.length === 1
      ? letters[0]
      : `${letters[0]}${letters[letters.length - 1]}`;
  return applyCase(picked ?? '', casing);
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

/**
 * Round or square user picture with an image, initials or a placeholder.
 * @tag war-avatar
 * @attr {WarAvatarShape} shape - `circle | rounded | square`; invalid values fall back to `circle`.
 * @attr {string} size - `xs | sm | md | lg | xl` or a custom pixel size such as `72` or `72px` (16 to 256); invalid values fall back to `md`. Initials scale with the size.
 * @attr {string} src - Image address; when it fails to load the initials or placeholder are shown.
 * @attr {string} name - Person or organisation name; used for the initials and the accessible name.
 * @attr {string} initials - Explicit initials (up to three characters) instead of the ones derived from `name`.
 * @attr {string} label - Accessible name that replaces `name`.
 * @attr {boolean} bordered - Draws a ring around the avatar. The ring never changes the layout size.
 * @attr {string} ring-color - Custom ring colour; invalid colours are ignored.
 * @attr {WarAvatarRing} ring - `solid | gradient`; `gradient` draws a story ring from design tokens. Unknown values are ignored.
 * @attr {boolean} seen - Marks a gradient ring as seen: it turns neutral and the accessible name says so.
 * @attr {WarAvatarStatus} status - `online | away | busy | offline`; a dot with a glyph and a spoken text. Unknown values are ignored.
 * @attr {WarAvatarCorner} status-position - `top-start | top-end | bottom-start | bottom-end` (default `bottom-end`); follows the writing direction.
 * @attr {string} badge - Count or short text overlaid on the top-end corner; `0` and empty values hide it.
 * @attr {number} badge-max - Highest count shown before `99+`-style capping (1 to 999, default 99).
 * @attr {WarAvatarInitialsCase} initials-case - `upper | lower | none`; invalid values fall back to `upper`.
 * @attr {number} elevation - Shadow strength from 0 to 2; invalid values fall back to 0.
 * @attr {string} overlay - Short glyph shown on hover and focus; always visible on touch devices.
 * @attr {boolean} disabled - Suppresses the overlay.
 * @attr {WarAvatarPlaceholder} placeholder - `silhouette` shows a neutral silhouette when there is no image or initials.
 * @attr {WarAvatarMark} mark - `verified | staff | crown`; a small mark on a bottom-start corner (top-start when the status uses it).
 * @attr {WarAvatarFit} fit - `cover | contain`; `contain` is the logo mode with a neutral background and padding.
 * @attr {WarAvatarPadding} padding - `none | xs | sm | md | lg` space around the content; defaults to `sm` with `fit="contain"`.
 * @slot - Custom content shown instead of the initials.
 * @slot placeholder - Custom placeholder art.
 * @slot mark - Custom mark.
 * @slot overlay - Custom overlay content, for example an upload button.
 * @csspart base - Avatar container.
 * @csspart ring - Ring behind the picture.
 * @csspart media - Picture area with the accessible name.
 * @csspart image - Image.
 * @csspart initials - Initials text.
 * @csspart status - Status dot.
 * @csspart badge - Badge.
 * @csspart mark - Mark.
 * @csspart overlay - Overlay.
 * @cssprop --war-avatar-size - Custom size.
 * @cssprop --war-avatar-radius - Custom corner radius.
 * @cssprop --war-avatar-ring-width - Ring width (default twice the border width).
 * @cssprop --war-avatar-font-family - Initials font family.
 * @cssprop --war-avatar-font-weight - Initials font weight.
 * @cssprop --war-avatar-background - Background behind initials.
 * @cssprop --war-avatar-foreground - Initials colour.
 */
export class WarAvatar extends WarElement {
  static development = false;
  static override properties = {
    shape: { reflect: true },
    size: { reflect: true },
    src: { reflect: true },
    name: { reflect: true },
    initials: { reflect: true },
    label: { reflect: true },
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
    disabled: { type: Boolean, reflect: true },
    placeholder: { reflect: true },
    mark: { reflect: true },
    fit: { reflect: true },
    padding: { reflect: true },
    failedSrc: { state: true },
    slottedMark: { state: true },
    slottedOverlay: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
        vertical-align: middle;
        --war-avatar-box: var(--war-avatar-size, 2.5rem);
      }
      :host([hidden]) {
        display: none;
      }
      :host([size='xs']) {
        --war-avatar-box: var(--war-avatar-size, 1.5rem);
      }
      :host([size='sm']) {
        --war-avatar-box: var(--war-avatar-size, 2rem);
      }
      :host([size='lg']) {
        --war-avatar-box: var(--war-avatar-size, 3.5rem);
      }
      :host([size='xl']) {
        --war-avatar-box: var(--war-avatar-size, 5rem);
      }
      [part='base'] {
        --war-avatar-r: var(--war-avatar-radius, var(--war-radius-full));
        --war-avatar-gap: var(--war-space-2xs);
        --war-avatar-ring-w: var(
          --war-avatar-ring-width,
          calc(var(--war-border-width) * 2)
        );
        --war-avatar-dot: max(
          var(--war-indicator-size-xs),
          calc(var(--war-avatar-box) * 0.28)
        );
        --war-avatar-corner: calc(var(--war-avatar-box) * 0.02);
        position: relative;
        display: block;
        inline-size: var(--war-avatar-box);
        block-size: var(--war-avatar-box);
        border-radius: var(--war-avatar-r);
        box-shadow: var(--war-avatar-elevation-shadow, none);
      }
      [part='base'][data-custom-size] {
        --war-avatar-box: var(--war-avatar-custom-size);
      }
      [part='base'][data-shape='rounded'] {
        --war-avatar-r: var(
          --war-avatar-radius,
          calc(var(--war-avatar-box) * 0.25)
        );
        --war-avatar-corner: calc(var(--war-avatar-box) * -0.1);
      }
      [part='base'][data-shape='square'] {
        --war-avatar-r: var(--war-avatar-radius, 0);
        --war-avatar-corner: calc(var(--war-avatar-box) * -0.1);
      }
      [part='media'] {
        position: relative;
        z-index: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        inline-size: 100%;
        block-size: 100%;
        overflow: hidden;
        border-radius: var(--war-avatar-r);
        background: var(
          --war-avatar-background,
          var(--war-color-primary-container)
        );
        color: var(--war-avatar-foreground, var(--war-color-on-primary-container));
        font-family: var(--war-avatar-font-family, var(--war-font-family));
        font-weight: var(
          --war-avatar-font-weight,
          var(--war-font-weight-semibold)
        );
        font-size: max(0.5rem, calc(var(--war-avatar-box) * 0.4));
        line-height: 1;
        user-select: none;
      }
      [part='media'][data-fit='contain'] {
        background: var(--war-avatar-background, var(--war-color-neutral-container));
      }
      [part='media'][data-padding='xs'] {
        padding: var(--war-space-xs);
      }
      [part='media'][data-padding='sm'] {
        padding: var(--war-space-sm);
      }
      [part='media'][data-padding='md'] {
        padding: var(--war-space-md);
      }
      [part='media'][data-padding='lg'] {
        padding: var(--war-space-lg);
      }
      [part='media'][data-padding='none'] {
        padding: 0;
      }
      [part='image'] {
        display: block;
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
      }
      [part='media'][data-fit='contain'] [part='image'] {
        object-fit: contain;
      }
      [part='initials'] {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: clip;
        max-inline-size: 100%;
      }
      .silhouette {
        inline-size: 70%;
        block-size: 70%;
        fill: currentColor;
      }
      [part='ring'] {
        position: absolute;
        inset: calc((var(--war-avatar-gap) + var(--war-avatar-ring-w)) * -1);
        z-index: 0;
        border-radius: calc(
          var(--war-avatar-r) + var(--war-avatar-gap) + var(--war-avatar-ring-w)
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
      [part='base'][data-ring] [part='media'] {
        box-shadow: 0 0 0 var(--war-avatar-gap) var(--war-color-surface);
      }
      [part='status'],
      [part='mark'] {
        position: absolute;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: center;
        inline-size: var(--war-avatar-dot);
        block-size: var(--war-avatar-dot);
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
      }
      [data-corner^='bottom'] {
        inset-block-end: var(--war-avatar-corner);
      }
      [data-corner$='start'] {
        inset-inline-start: var(--war-avatar-corner);
      }
      [data-corner$='end'] {
        inset-inline-end: var(--war-avatar-corner);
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
        border-radius: var(--war-avatar-r);
        overflow: hidden;
        background: color-mix(
          in srgb,
          var(--war-color-on-surface) 60%,
          transparent
        );
        color: var(--war-color-surface);
        font-size: max(0.625rem, calc(var(--war-avatar-box) * 0.4));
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
      [data-elevation='1'] {
        --war-avatar-elevation-shadow: var(--war-elevation-sm);
      }
      [data-elevation='2'] {
        --war-avatar-elevation-shadow: var(--war-elevation-md);
      }
      @media (prefers-reduced-motion: reduce) {
        [part='overlay'] {
          transition: none;
        }
      }
      @media print {
        [part='base'] {
          box-shadow: none;
        }
        [part='overlay'] {
          display: none;
        }
      }
      @media (forced-colors: active) {
        [part='media'] {
          border: var(--war-border-width) solid CanvasText;
          background: Canvas;
          color: CanvasText;
        }
        [part='ring'] {
          background: CanvasText;
          forced-color-adjust: none;
        }
        [part='ring'][data-seen] {
          background: GrayText;
        }
        [part='status'],
        [part='mark'],
        [part='badge'] {
          border-color: CanvasText;
          background: Canvas;
          color: CanvasText;
        }
        [part='overlay'] {
          background: Canvas;
          color: CanvasText;
        }
      }
    `,
  ];

  declare shape: WarAvatarShape;
  declare size: string | number;
  declare src: string;
  declare name: string;
  declare initials: string;
  declare label: string;
  declare bordered: boolean;
  declare ringColor: string | undefined;
  declare ring: WarAvatarRing | undefined;
  declare seen: boolean;
  declare status: WarAvatarStatus | undefined;
  declare statusPosition: WarAvatarCorner;
  declare badge: string | number | undefined;
  declare badgeMax: number;
  declare initialsCase: WarAvatarInitialsCase;
  declare elevation: number;
  declare overlay: string;
  declare disabled: boolean;
  declare placeholder: WarAvatarPlaceholder | undefined;
  declare mark: WarAvatarMark | undefined;
  declare fit: WarAvatarFit;
  declare padding: WarAvatarPadding | undefined;
  declare private failedSrc: string;
  declare private slottedMark: boolean;
  declare private slottedOverlay: boolean;

  constructor() {
    super();
    this.shape = 'circle';
    this.size = 'md';
    this.src = '';
    this.name = '';
    this.initials = '';
    this.label = '';
    this.bordered = false;
    this.seen = false;
    this.statusPosition = 'bottom-end';
    this.badgeMax = DEFAULT_BADGE_MAX;
    this.initialsCase = 'upper';
    this.elevation = 0;
    this.overlay = '';
    this.disabled = false;
    this.fit = 'cover';
    this.failedSrc = '';
    this.slottedMark = false;
    this.slottedOverlay = false;
  }

  private warn(message: string): void {
    devWarn('war-avatar', message, WarAvatar.development || isDevMode());
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('shape'))
      this.shape = enumOr(this.shape, AVATAR_SHAPES, 'circle');
    if (changed.has('size')) {
      const keyword = enumOr(this.size, AVATAR_SIZES, undefined);
      if (keyword) this.size = keyword;
      else if (parseCustomSize(this.size) === undefined) this.size = 'md';
    }
    if (changed.has('ring') && this.ring !== undefined)
      this.ring = enumOr(this.ring, AVATAR_RINGS, undefined);
    if (changed.has('status') && this.status !== undefined) {
      const status = enumOr(this.status, STATUS_NAMES, undefined);
      if (status === undefined)
        this.warn(`unknown status "${String(this.status)}" ignored.`);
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
    if (changed.has('placeholder') && this.placeholder !== undefined)
      this.placeholder = enumOr(this.placeholder, AVATAR_PLACEHOLDERS, undefined);
    if (changed.has('mark') && this.mark !== undefined)
      this.mark = enumOr(this.mark, MARK_NAMES, undefined);
    for (const key of ['name', 'initials', 'label', 'overlay', 'src'] as const)
      if (changed.has(key) && typeof this[key] !== 'string') this[key] = '';
    if (changed.has('src')) this.failedSrc = '';
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (
      (changed.has('name') || changed.has('label') || changed.has('status')) &&
      this.accessibleName === ''
    )
      this.warn('an avatar without a name or label is hidden from assistive technology.');
  }

  private get shownInitials(): string {
    const explicit = this.initials.trim();
    if (explicit)
      return applyCase(
        Array.from(explicit).slice(0, MAX_INITIALS).join(''),
        this.initialsCase,
      );
    return initialsOf(this.name, this.initialsCase);
  }

  private get badgeText(): string {
    return formatBadge(this.badge, this.badgeMax);
  }

  private get showImage(): boolean {
    return this.src.trim() !== '' && this.failedSrc !== this.src;
  }

  private get hasPlaceholder(): boolean {
    return this.placeholder === 'silhouette';
  }

  private get hasOverlay(): boolean {
    return !this.disabled && (this.overlay.trim() !== '' || this.slottedOverlay);
  }

  private get markName(): WarAvatarMark | undefined {
    return this.mark && this.mark in MARKS ? this.mark : undefined;
  }

  private get hasMark(): boolean {
    return this.markName !== undefined || this.slottedMark;
  }

  /** Where the mark sits: it moves aside when the status uses its corner. */
  private get markCorner(): WarAvatarCorner {
    return this.status && this.statusPosition === 'bottom-start'
      ? 'top-start'
      : 'bottom-start';
  }

  private get ringKind(): WarAvatarRing | undefined {
    if (this.ring) return this.ring;
    return this.bordered ? 'solid' : undefined;
  }

  /** Name read by assistive technology, including the information shown only visually. */
  private get accessibleName(): string {
    const base =
      this.label.trim() ||
      this.name.trim() ||
      (this.hasPlaceholder && !this.showImage ? 'Unknown user' : '');
    const parts = [base];
    if (this.status) parts.push(this.status);
    const badge = this.badgeText;
    if (badge) parts.push(`${badge} notifications`);
    if (this.markName) parts.push(this.markName);
    if (this.ring === 'gradient')
      parts.push(this.seen ? 'story seen' : 'new story');
    return parts.filter(Boolean).join(', ');
  }

  private readonly handleSlot = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    const has = slot.assignedNodes({ flatten: true }).length > 0;
    if (slot.name === 'mark') this.slottedMark = has;
    else if (slot.name === 'overlay') this.slottedOverlay = has;
  };

  private readonly handleError = (): void => {
    this.failedSrc = this.src;
  };

  private renderFallback() {
    const initials = this.shownInitials;
    if (initials) return html`<span part="initials">${initials}</span>`;
    if (this.hasPlaceholder)
      return html`<slot name="placeholder"
        >${svg`<svg class="silhouette" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="8" r="4.5"></circle><path d="M3 22c0-5 4-8.5 9-8.5s9 3.5 9 8.5z"></path></svg>`}</slot
      >`;
    return nothing;
  }

  override render() {
    const keyword = enumOr(this.size, AVATAR_SIZES, undefined);
    const customSize = keyword ? undefined : parseCustomSize(this.size);
    const ring = this.ringKind;
    const ringValue = String(this.ringColor ?? '').trim();
    const ringColor =
      ring === 'solid' && isValidColor(ringValue) ? ringValue : undefined;
    const name = this.accessibleName;
    const padding = this.padding ?? (this.fit === 'contain' ? 'sm' : undefined);
    const status = this.status ? STATUSES[this.status] : undefined;
    const mark = this.markName ? MARKS[this.markName] : undefined;
    const badge = this.badgeText;
    const styles = {
      '--war-avatar-custom-size':
        customSize !== undefined ? `${customSize}px` : undefined,
      '--war-avatar-ring-custom': ringColor,
    };
    return html`<span
      part="base"
      data-shape=${this.shape}
      data-elevation=${this.elevation}
      ?data-custom-size=${customSize !== undefined}
      ?data-ring=${ring !== undefined}
      style=${styleMap(styles)}
    >
      ${ring
        ? html`<span
            part="ring"
            aria-hidden="true"
            data-ring=${ring}
            ?data-seen=${ring === 'gradient' && this.seen}
          ></span>`
        : nothing}
      <span
        part="media"
        role=${ifDefined(name ? 'img' : undefined)}
        aria-label=${ifDefined(name || undefined)}
        aria-hidden=${ifDefined(name ? undefined : 'true')}
        data-fit=${this.fit}
        data-padding=${ifDefined(padding)}
        >${this.showImage
          ? html`<img
              part="image"
              src=${this.src}
              alt=""
              draggable="false"
              @error=${this.handleError}
            />`
          : html`<slot>${this.renderFallback()}</slot>`}</span
      >
      ${status
        ? html`<span
            part="status"
            aria-hidden="true"
            data-status=${this.status}
            data-tone=${status.tone}
            data-corner=${this.statusPosition}
            >${status.glyph}</span
          >`
        : nothing}
      ${this.hasMark
        ? html`<span
            part="mark"
            aria-hidden="true"
            data-tone=${ifDefined(mark?.tone)}
            data-corner=${this.markCorner}
            ><slot name="mark" @slotchange=${this.handleSlot}
              >${mark?.glyph ?? nothing}</slot
            ></span
          >`
        : html`<slot name="mark" hidden @slotchange=${this.handleSlot}></slot>`}
      ${badge
        ? html`<span part="badge" aria-hidden="true">${badge}</span>`
        : nothing}
      ${this.disabled
        ? html`<slot name="overlay" hidden @slotchange=${this.handleSlot}></slot>`
        : html`<span part="overlay" ?hidden=${!this.hasOverlay}
            ><slot name="overlay" @slotchange=${this.handleSlot}
              ><span aria-hidden="true">${this.overlay.trim()}</span></slot
            ></span
          >`}
    </span>`;
  }
}

defineWarElement('avatar', WarAvatar);
