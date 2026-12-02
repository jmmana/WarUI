import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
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

const CHIP_VARIANTS = [
  'default',
  'filter',
  'choice',
  'input',
  'suggestion',
] as const;
const CHIP_SIZES = ['sm', 'md', 'lg'] as const satisfies readonly WarSize[];
const CHIP_SHAPES = ['rounded', 'pill'] as const satisfies readonly WarShape[];
const LINK_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'] as const;
const IMAGE_PROTOCOLS = ['http:', 'https:'] as const;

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
export type WarChipVariant = (typeof CHIP_VARIANTS)[number];
export type WarChipSize = (typeof CHIP_SIZES)[number];
export type WarChipShape = (typeof CHIP_SHAPES)[number];
export type WarChipStatus = keyof typeof STATUSES;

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
 * @attr {WarAppearance} appearance - `filled | outlined | soft`. Invalid values are ignored.
 * @attr {string} avatar - Image URL shown before the label (http, https or relative); falls back to the initial when it fails to load.
 * @attr {number} count - Non-negative integer shown after the label; invalid values are ignored.
 * @attr {number} count-max - Largest count shown in full (default 99); larger counts show `99+`.
 * @attr {boolean} clickable - Render as a button with hover, focus and pressed states.
 * @attr {string} href - Render a link. Unsafe URLs such as `javascript:` are ignored.
 * @attr {string} target - Link target context; `_blank` marks the link as external.
 * @attr {string} rel - Link relationship.
 * @attr {string} external-label - Screen-reader text appended to external links (default `external link`).
 * @attr {boolean} selectable - Toggle `selected` on activation (implied by `filter` and `choice`).
 * @attr {boolean} selected - Selected state.
 * @attr {boolean} required - A selected choice chip cannot be deselected by the user.
 * @attr {string} name - Group name; selecting a choice chip deselects the others with the same name (or its siblings when empty).
 * @attr {string} value - Value exposed in events; defaults to the label.
 * @attr {WarChipStatus} status - `active | success | pending | warning | failed | error | info | inactive`; shows a glyph and text besides the colour. Unknown values are ignored.
 * @attr {boolean} invalid - Marks an input chip as invalid.
 * @attr {string} pattern - Regular expression the value must match, else the chip is invalid. A malformed pattern is ignored.
 * @attr {string} remove-label - Accessible name prefix of the remove button (default `Remove`).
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
 * @attr {boolean} show-on-focus - Show the tooltip on focus (default true; `show-on-focus="false"` turns it off).
 * @attr {boolean} show-on-hover - Show the tooltip on hover (default true; `show-on-hover="false"` turns it off).
 * @attr {WarChipMotion} motion - `auto | reduce | full`; `auto` follows `prefers-reduced-motion`.
 * @attr {boolean} touch-targets - Always give the chip and its remove button a 44 px target and let the label wrap, instead of only on coarse pointers.
 * @slot - Rich content shown after the label.
 * @slot icon - Leading icon.
 * @slot avatar - Leading avatar, replaces the `avatar` attribute.
 * @slot secondary - Secondary line of text.
 * @slot trailing - Trailing icon or content, shown before the count.
 * @fires {CustomEvent<{variant:string,value:string}>} war-click - Cancelable event before a chip is activated.
 * @fires {CustomEvent<{selected:boolean,value:string}>} war-change - Cancelable event before the selected state changes.
 * @fires {CustomEvent<{value:string,label:string}>} war-remove - Cancelable event when an input chip asks to be removed.
 * @fires {CustomEvent<{value:string}>} war-suggest - A suggestion chip was activated.
 * @fires {CustomEvent<{key:string,action:string,variant:string}>} war-key - A mapped key was handled (see `keymap`).
 * @fires {CustomEvent<{message:string}>} war-announce - A message was sent to the live region.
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
 * @csspart tooltip - Tooltip bubble.
 * @csspart text-alternative - Text form of the chip.
 * @cssprop --war-chip-background - Custom background.
 * @cssprop --war-chip-foreground - Custom foreground.
 * @cssprop --war-chip-border - Custom border color.
 * @cssprop --war-chip-max-inline-size - Maximum width before the label is truncated.
 */
export class WarChip extends WarElement {
  static development = false;
  static override properties = {
    label: { reflect: true },
    variant: { reflect: true },
    size: { reflect: true },
    tone: { reflect: true },
    appearance: { reflect: true },
    avatar: { reflect: true },
    count: { type: Number, reflect: true },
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
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    reason: { reflect: true },
    shape: { reflect: true },
    groupDisabled: { attribute: false },
    groupReadonly: { attribute: false },
    groupSelectable: { attribute: false },
    avatarFailed: { state: true },
    ariaLabelText: { attribute: 'aria-label' },
    ariaLabelledbyIds: { attribute: 'aria-labelledby' },
    ariaDescribedbyIds: { attribute: 'aria-describedby' },
    announceLevel: { attribute: 'announce-level', reflect: true },
    textAlternative: { attribute: 'text-alternative', reflect: true },
    tooltip: { reflect: true },
    showOnFocus: { attribute: 'show-on-focus', converter: defaultTrue },
    showOnHover: { attribute: 'show-on-hover', converter: defaultTrue },
    motion: { reflect: true },
    touchTargets: { type: Boolean, attribute: 'touch-targets', reflect: true },
    tooltipOpen: { state: true },
    changeSummary: { state: true },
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
        min-block-size: var(--war-control-block-size);
        border: var(--war-border-width) solid
          var(--war-chip-border, var(--war-chip-stroke));
        border-radius: var(--war-radius-lg);
        background: var(--war-chip-background, var(--war-chip-fill));
        color: var(--war-chip-foreground, var(--war-chip-text));
        font-size: var(--war-font-size-sm);
      }
      [part='control'] {
        display: flex;
        flex: 1 1 auto;
        align-items: center;
        gap: var(--war-space-xs);
        min-inline-size: 0;
        min-block-size: inherit;
        padding-inline: var(--war-space-sm);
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
        min-block-size: calc(
          var(--war-control-block-size) - var(--war-space-sm)
        );
        font-size: var(--war-font-size-sm);
      }
      :host([size='lg']) [part='base'] {
        min-block-size: calc(
          var(--war-control-block-size) + var(--war-space-xs)
        );
        font-size: var(--war-font-size-md);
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
      [part='secondary'] {
        font-size: var(--war-font-size-xs, var(--war-font-size-sm));
        opacity: 0.8;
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
        font-variant-numeric: tabular-nums;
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
      [part='remove']:hover {
        background: color-mix(in srgb, currentColor 12%, transparent);
      }
      [part='remove']:disabled {
        cursor: default;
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
        [part='remove'] {
          min-inline-size: var(--war-touch-target-size, 2.75rem);
        }
      }
      :host([touch-targets]) [part='base'] {
        min-block-size: var(--war-touch-target-size, 2.75rem);
      }
      :host([touch-targets]) [part='remove'] {
        min-inline-size: var(--war-touch-target-size, 2.75rem);
      }
      :host([touch-targets]) [part='label'],
      :host([touch-targets]) [part='secondary'] {
        overflow-wrap: anywhere;
        white-space: normal;
      }
      [part='control']:focus-visible,
      [part='remove']:focus-visible {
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
      [part='text-alternative'] {
        display: block;
        font-size: var(--war-font-size-sm);
        overflow-wrap: anywhere;
      }
      /* Motion override: reduce wins over the system preference, full ignores it. */
      :host([motion='reduce']) *,
      :host([motion='reduce']) *::before,
      :host([motion='reduce']) *::after {
        animation: none !important;
        transition: none !important;
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) *,
        :host(:not([motion='full'])) *::before,
        :host(:not([motion='full'])) *::after {
          animation: none !important;
          transition: none !important;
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
      @media (forced-colors: active) {
        [part='base'] {
          border-color: ButtonText;
          background: ButtonFace;
          color: ButtonText;
          forced-color-adjust: auto;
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
        [part='remove']:focus-visible {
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
  declare appearance: WarAppearance | undefined;
  declare avatar: string | undefined;
  declare count: number | undefined;
  declare countMax: number;
  declare clickable: boolean;
  declare href: string | undefined;
  declare target: string | undefined;
  declare rel: string | undefined;
  declare externalLabel: string;
  declare selectable: boolean;
  declare selected: boolean;
  declare required: boolean;
  declare name: string;
  declare value: string;
  declare status: WarChipStatus | undefined;
  declare invalid: boolean;
  declare pattern: string | undefined;
  declare removeLabel: string;
  declare disabled: boolean;
  declare readonly: boolean;
  declare reason: string | undefined;
  declare shape: WarChipShape;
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
  declare showOnFocus: boolean;
  declare showOnHover: boolean;
  declare motion: WarChipMotion;
  declare touchTargets: boolean;
  declare private tooltipOpen: boolean;
  /** Summary produced by the last `describeChanges()` call. */
  declare changeSummary: string;

  private readonly uid = ++chipId;
  private live: LiveRegionController | undefined;
  private announceQueue: string[] = [];
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private tooltipDismissed = false;
  private hovered = false;
  private baseline: Record<string, unknown> | undefined;

  constructor() {
    super();
    this.announceLevel = 'off';
    this.textAlternative = 'hidden';
    this.showOnFocus = true;
    this.showOnHover = true;
    this.motion = 'auto';
    this.touchTargets = false;
    this.tooltipOpen = false;
    this.changeSummary = '';
    this.label = '';
    this.variant = 'default';
    this.size = 'md';
    this.countMax = 99;
    this.clickable = false;
    this.externalLabel = 'external link';
    this.selectable = false;
    this.selected = false;
    this.required = false;
    this.name = '';
    this.value = '';
    this.invalid = false;
    this.removeLabel = 'Remove';
    this.disabled = false;
    this.readonly = false;
    this.shape = 'rounded';
    this.groupDisabled = false;
    this.groupReadonly = false;
    this.groupSelectable = false;
    this.avatarFailed = false;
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
    return this.disabled || this.groupDisabled;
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
    if (this.invalid) return true;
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
        'button[part=control]:not(:disabled), a[part=control][href], span[part=control][tabindex="0"], [part=remove]:not(:disabled)',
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
    if (this.variant !== 'default') parts.push(`${VARIANT_NAMES[this.variant]}.`);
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
    if (this.isSelectable) parts.push(this.selected ? 'selected' : 'not selected');
    if (this.status) parts.push(`status ${this.status}`);
    if (this.count !== undefined) parts.push(`count ${this.count}`);
    if (this.safeHref !== undefined)
      parts.push(`link to ${this.safeHref}${this.isExternal ? ` (${this.externalLabel})` : ''}`);
    if (this.isInvalid) parts.push('invalid');
    if (this.isDisabled) parts.push('disabled');
    else if (this.isReadonly) parts.push('read-only');
    if (this.reason && (this.isDisabled || this.isReadonly))
      parts.push(this.reason);
    if (this.tooltip) parts.push(`details: ${this.tooltip}`);
    const state = parts.length ? `: ${parts.join(', ')}` : '';
    const keys = this.keyHelp;
    return `${head}${state}.${keys ? ` ${keys}` : ''}`;
  }

  /** The keys that apply to this chip in its current state (see `CHIP_KEYMAP`). */
  get keymap(): readonly WarChipKeyBinding[] {
    const operable = !this.isDisabled && !this.isReadonly;
    return CHIP_KEYMAP.filter((binding) => {
      switch (binding.action) {
        case 'activate':
          return this.interactive && operable;
        case 'remove':
          return this.variant === 'input' && operable;
        default:
          return Boolean(this.tooltip);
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
      role: this.variant === 'choice' ? 'radio' : this.safeHref ? 'link' : this.interactive ? 'button' : 'text',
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

  /** True when animations are off: `motion="reduce"`, or `auto` with the system preference. */
  get isMotionReduced(): boolean {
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
    if (this.announceTimer !== undefined) clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(
      () => this.flushAnnouncements(),
      ANNOUNCE_GROUP_MS,
    );
  }

  private flushAnnouncements(): void {
    if (this.announceTimer !== undefined) clearTimeout(this.announceTimer);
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
      changes.push(`label changed from "${String(before.label)}" to "${String(now.label)}"`);
    if (before.selected !== now.selected)
      changes.push(now.selected ? 'now selected' : 'no longer selected');
    if (before.count !== now.count) {
      if (typeof before.count === 'number' && typeof now.count === 'number') {
        const delta = now.count - before.count;
        changes.push(
          `count ${delta > 0 ? 'rose' : 'fell'} by ${Math.abs(delta)}, from ${before.count} to ${now.count}`,
        );
      } else {
        changes.push(now.count === undefined ? 'count removed' : `count is now ${now.count}`);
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

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(() => {
      if (this.announceTimer !== undefined) this.flushAnnouncements();
    });
  }

  private syncTooltip(): void {
    this.tooltipOpen =
      Boolean(this.tooltip) &&
      !this.tooltipDismissed &&
      ((this.hovered && this.showOnHover) || (this.focused && this.showOnFocus));
  }

  private focused = false;

  private readonly handlePointerEnter = (): void => {
    this.hovered = true;
    this.syncTooltip();
  };

  private readonly handlePointerLeave = (): void => {
    this.hovered = false;
    if (!this.focused) this.tooltipDismissed = false;
    this.syncTooltip();
  };

  private readonly handleFocusIn = (): void => {
    this.focused = true;
    this.syncTooltip();
  };

  private readonly handleFocusOut = (): void => {
    this.focused = false;
    if (!this.hovered) this.tooltipDismissed = false;
    this.syncTooltip();
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('variant'))
      this.variant = enumOr(this.variant, CHIP_VARIANTS, 'default');
    if (changed.has('size')) this.size = enumOr(this.size, CHIP_SIZES, 'md');
    if (changed.has('shape'))
      this.shape = enumOr(this.shape, CHIP_SHAPES, 'rounded');
    if (changed.has('tone') && this.tone !== undefined)
      this.tone = enumOr(this.tone, WAR_TONES, undefined);
    if (changed.has('appearance') && this.appearance !== undefined)
      this.appearance = enumOr(this.appearance, WAR_APPEARANCES, undefined);
    if (changed.has('status') && this.status !== undefined)
      this.status = enumOr(this.status, STATUS_NAMES, undefined);
    if (changed.has('count') && this.count !== undefined) {
      const count = Number(this.count);
      this.count =
        Number.isFinite(count) && Number.isInteger(count) && count >= 0
          ? count
          : undefined;
    }
    if (changed.has('countMax')) {
      const max = Number(this.countMax);
      this.countMax = Number.isFinite(max) && max >= 0 ? Math.floor(max) : 99;
    }
    if (changed.has('avatar')) this.avatarFailed = false;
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
        { variant: this.variant, value },
        { cancelable: true },
      )
    ) {
      event.preventDefault();
      return;
    }
    if (this.isSelectable) {
      const next = !this.selected;
      if (!next && this.required && this.variant === 'choice') return;
      if (!this.emit('change', { selected: next, value }, { cancelable: true }))
        return;
      this.selected = next;
      if (next && this.variant === 'choice') this.deselectPeers();
      this.announce(
        this.verbose(`${this.accessibleName} ${next ? 'selected' : 'not selected'}`),
      );
    }
    if (this.variant === 'suggestion') this.emit('suggest', { value });
  };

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
    const proceeded = this.emit(
      'remove',
      { value: this.resolvedValue, label: this.label },
      { cancelable: true },
    );
    if (!proceeded) return;
    this.announce(this.verbose(`${name} removed`));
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

  private readonly handleKeydown = (event: KeyboardEvent): void => {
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

  private renderLeading() {
    const statusDef = this.status ? STATUSES[this.status] : undefined;
    const initial = [...this.label.trim()][0]?.toUpperCase() ?? '';
    const avatarUrl = safeUrl(this.avatar, this.ownerDocument, IMAGE_PROTOCOLS);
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
    const text = this.label || statusName || '';
    const showStatusText =
      statusName !== undefined && this.label.toLowerCase() !== statusName;
    const count = this.count;
    const shown =
      count === undefined
        ? undefined
        : count > this.countMax
          ? `${this.countMax}+`
          : String(count);
    return html`
      ${this.renderLeading()}
      <span part="content">
        <span
          part="label"
          title=${ifDefined(this.tooltip ? undefined : text || undefined)}
          >${
            showStatusText && this.label
              ? html`<span class="sr-only">${statusName}: </span>`
              : nothing
          }${text}<slot></slot
        ></span>
        <span part="secondary"><slot name="secondary"></slot></span>
      </span>
      <span part="trailing"><slot name="trailing"></slot></span>
      ${
        this.reason && (this.isDisabled || this.isReadonly)
          ? html`<span class="sr-only"> (${this.reason})</span>`
          : nothing
      }
      ${
        shown !== undefined
          ? html`<span
              part="count"
              title=${ifDefined(shown !== String(count) ? String(count) : undefined)}
              >${shown}</span
            >`
          : nothing
      }
    `;
  }

  override render() {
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
    const describedBy =
      [
        showText ? altId : '',
        description ? descId : '',
        this.tooltip ? tipId : '',
      ]
        .filter(Boolean)
        .join(' ') || undefined;
    let control;
    if (href !== undefined) {
      const external = this.isExternal;
      control = html`<a
        part="control"
        aria-label=${ifDefined(explicitName)}
        aria-describedby=${ifDefined(describedBy)}
        href=${ifDefined(this.isDisabled ? undefined : href)}
        target=${ifDefined(this.target)}
        rel=${ifDefined(
          this.rel ??
            (this.target === '_blank' ? 'noopener noreferrer' : undefined),
        )}
        role=${ifDefined(this.isDisabled ? 'link' : undefined)}
        tabindex=${ifDefined(this.isDisabled ? -1 : undefined)}
        aria-disabled=${ifDefined(this.isDisabled ? 'true' : undefined)}
        data-external=${ifDefined(external ? '' : undefined)}
        >${contents}${
          external
            ? html`<span class="sr-only"> (${this.externalLabel})</span>`
            : nothing
        }</a
      >`;
    } else if (this.interactive) {
      const choice = this.variant === 'choice';
      control = html`<button
        part="control"
        type="button"
        role=${ifDefined(choice ? 'radio' : undefined)}
        aria-label=${ifDefined(explicitName)}
        aria-describedby=${ifDefined(describedBy)}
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
        role=${ifDefined(labelled ? 'group' : undefined)}
        tabindex=${ifDefined(this.tooltip && !this.isDisabled ? 0 : undefined)}
        aria-label=${ifDefined(explicitName)}
        aria-describedby=${ifDefined(describedBy)}
        aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
        >${contents}</span
      >`;
    }
    return html`<span
      part="base"
      @mouseenter=${this.handlePointerEnter}
      @mouseleave=${this.handlePointerLeave}
      @focusin=${this.handleFocusIn}
      @focusout=${this.handleFocusOut}
      title=${ifDefined(
        this.reason && (this.isDisabled || this.isReadonly)
          ? this.reason
          : undefined,
      )}
      ?data-disabled=${this.isDisabled}
      ?data-readonly=${this.isReadonly}
      @click=${this.handleClick}
      @keydown=${this.handleKeydown}
    >
      ${control}
      ${
        this.variant === 'input' && !this.isReadonly
          ? html`<button
              part="remove"
              type="button"
              ?disabled=${this.isDisabled}
              aria-label=${`${this.removeLabel} ${this.label}`.trim()}
              @click=${this.handleRemove}
            >
              <span aria-hidden="true">✕</span>
            </button>`
          : nothing
      }
      ${
        this.tooltip
          ? html`<span
              part="tooltip"
              id=${tipId}
              role="tooltip"
              ?hidden=${!this.tooltipOpen}
              >${this.tooltip}</span
            >`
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
