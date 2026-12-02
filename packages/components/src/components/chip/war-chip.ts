import {
  css,
  html,
  nothing,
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
 * @attr {boolean} removable - Show a remove button on any variant. After a non-cancelled `war-remove` the chip animates away and removes itself from the DOM (input chips only emit the event and leave removal to the app).
 * @attr {string} remove-keys - Comma separated `KeyboardEvent.key` values that request removal while the chip is focused (default `Backspace,Delete`). Keys are ignored while an IME composes. Focus moves to the next chip, else the previous one.
 * @attr {number} undo - Milliseconds during which a removal can be undone (default 0, no undo). The chip shows `<label> removed` with an Undo button, or Ctrl/Cmd+Z, until it expires.
 * @attr {string} undo-label - Text of the undo button (default `Undo`).
 * @attr {string} removed-label - Text shown after the label while a removal can be undone (default `removed`).
 * @attr {string} error - Validation message; marks the chip invalid and is shown as a tooltip and read by screen readers.
 * @attr {boolean} disabled - Remove from the tab order and block activation.
 * @attr {boolean} readonly - Keep the chip focusable and readable but block activation, selection and removal.
 * @attr {string} reason - Why the chip is disabled or read-only; shown as a tooltip and read by screen readers.
 * @attr {WarChipShape} shape - `rounded | pill`; invalid values fall back to `rounded`.
 * @slot - Rich content shown after the label.
 * @slot icon - Leading icon.
 * @slot avatar - Leading avatar, replaces the `avatar` attribute.
 * @slot secondary - Secondary line of text.
 * @slot trailing - Trailing icon or content, shown before the count.
 * @fires {CustomEvent<{variant:string,value:string}>} war-click - Cancelable event before a chip is activated.
 * @fires {CustomEvent<{selected:boolean,value:string}>} war-change - Cancelable event before the selected state changes.
 * @fires {CustomEvent<{value:string,label:string}>} war-remove - Cancelable event when an input chip asks to be removed.
 * @fires {CustomEvent<{value:string,label:string}>} war-removed - A removable chip finished leaving the DOM (fired just before it is detached).
 * @fires {CustomEvent<{value:string,label:string}>} war-undo - A pending removal was undone.
 * @fires {CustomEvent<{value:string}>} war-suggest - A suggestion chip was activated.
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
    removable: { type: Boolean, reflect: true },
    removeKeys: {
      attribute: 'remove-keys',
      converter: {
        fromAttribute: (text: string | null): string[] =>
          text ? text.split(',').map((key) => key.trim()) : [],
      },
    },
    undo: { type: Number, reflect: true },
    undoLabel: { attribute: 'undo-label' },
    removedLabel: { attribute: 'removed-label' },
    error: { reflect: true },
    pendingRemoval: { state: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    reason: { reflect: true },
    shape: { reflect: true },
    groupDisabled: { attribute: false },
    groupReadonly: { attribute: false },
    groupSelectable: { attribute: false },
    avatarFailed: { state: true },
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
          min-block-size: var(--war-control-block-size);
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
          border-color: currentColor;
        }
        :host([selected]) [part='base'] {
          border-width: calc(var(--war-border-width) * 3);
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
  declare removable: boolean;
  declare removeKeys: string[];
  declare undo: number;
  declare undoLabel: string;
  declare removedLabel: string;
  declare error: string | undefined;
  declare private pendingRemoval: boolean;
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

  constructor() {
    super();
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
    this.removable = false;
    this.removeKeys = [...DEFAULT_REMOVE_KEYS];
    this.undo = 0;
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

  override click(): void {
    this.renderRoot.querySelector<HTMLElement>('[part=control]')?.click();
  }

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
    if (changed.has('removeKeys'))
      this.removeKeys = Array.isArray(this.removeKeys)
        ? this.removeKeys.filter((key) => typeof key === 'string' && key)
        : [...DEFAULT_REMOVE_KEYS];
    if (changed.has('undo')) {
      const undo = Number(this.undo);
      this.undo = Number.isFinite(undo) && undo > 0 ? Math.floor(undo) : 0;
    }
  }

  /** True when the chip shows a remove button and reacts to the remove keys. */
  get canRemove(): boolean {
    return this.variant === 'input' || this.removable;
  }

  private removeTimer: ReturnType<typeof setTimeout> | undefined;

  /** Focuses the first focusable part (control, link, remove or undo button). */
  override focus(options?: FocusOptions): void {
    this.renderRoot
      .querySelector<HTMLElement>('button:not([disabled]), a[href]')
      ?.focus(options);
  }

  protected override updated(changed: PropertyValues<this>): void {
    this.toggleAttribute('data-invalid', this.isInvalid);
    if (
      (changed.has('label') ||
        changed.has('clickable') ||
        changed.has('variant')) &&
      this.interactive &&
      !this.label.trim() &&
      !this.textContent?.trim()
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
    }
    if (this.variant === 'suggestion') this.emit('suggest', { value });
  };

  private readonly handleRemove = (event: MouseEvent): void => {
    event.stopPropagation();
    this.requestRemove();
  };

  private requestRemove(): void {
    if (this.isDisabled || this.isReadonly) return;
    if (this.pendingRemoval || this.hasAttribute('data-removing')) return;
    const proceed = this.emit(
      'remove',
      { value: this.resolvedValue, label: this.label },
      { cancelable: true },
    );
    // Input chips leave removal to the app; `removable` chips remove themselves.
    if (!proceed || !this.removable) return;
    if (this.undo > 0) this.startUndoWindow();
    else this.leave();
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
    this.removeTimer = setTimeout(() => this.leave(), this.undo);
  }

  /** Moves focus to the next chip (else the previous one) and animates away. */
  private leave(): void {
    clearTimeout(this.removeTimer);
    if (this.holdsFocus) {
      const near = [this.nextElementSibling, this.previousElementSibling].find(
        (el): el is WarChip => el instanceof WarChip,
      );
      near?.focus();
    }
    this.setAttribute('data-removing', '');
    const reduced =
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches ?? false;
    this.removeTimer = setTimeout(
      () => {
        this.emit('removed', {
          value: this.resolvedValue,
          label: this.label,
        });
        this.remove();
      },
      reduced ? 0 : REMOVE_ANIMATION_MS,
    );
  }

  private undoRemoval(): void {
    if (!this.pendingRemoval) return;
    clearTimeout(this.removeTimer);
    this.pendingRemoval = false;
    this.emit('undo', { value: this.resolvedValue, label: this.label });
    void this.updateComplete.then(() => this.focus());
  }

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (this.pendingRemoval) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        this.undoRemoval();
      }
      return;
    }
    // Keys pressed while an IME composes belong to the IME, not to the chip.
    if (event.isComposing || event.keyCode === 229) return;
    if (this.canRemove && this.removeKeys.includes(event.key)) {
      event.preventDefault();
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
        <span part="label" title=${ifDefined(text || undefined)}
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
        this.error
          ? html`<span class="sr-only"> (${this.error})</span>`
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
    let control;
    if (href !== undefined) {
      const external = this.isExternal;
      control = html`<a
        part="control"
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
        ?disabled=${this.isDisabled}
        aria-pressed=${ifDefined(this.isSelectable && !choice ? String(this.selected) : undefined)}
        aria-checked=${ifDefined(choice ? String(this.selected) : undefined)}
        aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
      >
        ${contents}
      </button>`;
    } else {
      control = html`<span
        part="control"
        aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
        >${contents}</span
      >`;
    }
    return html`<span
      part="base"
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
        this.canRemove && !this.isReadonly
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
    </span>`;
  }
}

defineWarElement('chip', WarChip);
