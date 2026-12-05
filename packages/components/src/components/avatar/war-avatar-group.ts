import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { reducedMotion } from '../../base/styles.js';
import { WarElement } from '../../base/war-element.js';
import { clamp, enumOr } from '../../base/variants.js';
import type {
  WarAvatar,
  WarAvatarSelectDetail,
  WarAvatarSize,
} from './war-avatar.js';

const LAYOUTS = ['stack', 'row', 'grid', 'list'] as const;
const SPACINGS = ['none', 'xs', 'sm', 'md', 'lg'] as const;
const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
const SELECTION_MODES = ['none', 'single', 'multiple'] as const;
const MAX_OVERLAP = 80;
const DEFAULT_OVERLAP = 25;
const MAX_COUNTER = 999;

export type WarAvatarGroupLayout = (typeof LAYOUTS)[number];
export type WarAvatarGroupSpacing = (typeof SPACINGS)[number];
export type WarAvatarGroupSelectionMode = (typeof SELECTION_MODES)[number];

/** Field names used to map person records into generated avatar elements. */
export interface WarAvatarGroupFields {
  name?: string;
  value?: string;
  src?: string;
  status?: string;
  label?: string;
  subtitle?: string;
}
export type WarAvatarGroupItem = Readonly<Record<string, unknown>>;

function toCount(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

/**
 * Lays out `war-avatar` children as an overlapping stack, a row, a grid or a
 * vertical list, with an overflow counter, an add button and selection.
 * @tag war-avatar-group
 * @attr {string} label - Accessible name of the group (for example `Project members`).
 * @attr {WarAvatarGroupLayout} layout - `stack | row | grid | list`; invalid values fall back to `stack`.
 * @attr {number} overlap - Overlap of neighbouring avatars in a stack, as a percentage of the avatar size (0 to 80, default 25). The last avatar is on top.
 * @attr {WarAvatarGroupSpacing} spacing - Gap in `row`, `grid` and `list` layouts: `none | xs | sm | md | lg` (default `sm`).
 * @attr {boolean} wrap - Let a `row` wrap onto several lines.
 * @attr {WarAvatarSize} size - Size given to every avatar: `xs | sm | md | lg | xl` (default `md`).
 * @attr {number} max - Show only the first N avatars plus a `+N` counter; invalid or 0 means no limit.
 * @attr {string} overflow-label - Accessible name of the counter; `{count}` is replaced by the hidden count (default `{count} more`).
 * @attr {boolean} add-button - Show a plus button after the avatars.
 * @attr {string} add-label - Accessible name of the add button (default `Add person`).
 * @attr {number} capacity - Largest number of avatars; the add button is disabled when it is reached. 0 means no limit.
 * @attr {WarAvatarGroupSelectionMode} selection-mode - `none | single | multiple`; avatars become selectable. Invalid values fall back to `none`.
 * @attr {number} max-selected - Largest selection in `multiple` mode; invalid or 0 means no limit.
 * @attr {boolean} disabled - Disable every avatar and the add button.
 * @prop {WarAvatarGroupItem[]} items - Optional data source used to generate and efficiently update avatar children.
 * @prop {WarAvatarGroupFields} fields - Names of the data fields mapped to each avatar; defaults to `name`, `id`, `src`, `status`, and `subtitle`.
 * @slot - `war-avatar` elements, in display order.
 * @fires {CustomEvent<{count:number,names:string[],values:string[]}>} war-overflow - The overflow counter was activated.
 * @fires {CustomEvent<{}>} war-add - The add button was activated.
 * @fires {CustomEvent<{value:string[],mode:string}>} war-selection-change - The selection changed through user input.
 * @csspart base - The list container.
 * @csspart overflow - The `+N` counter button.
 * @csspart add - The add button.
 * @cssprop --war-avatar-group-overlap - Overlap factor (set from `overlap`).
 */
export class WarAvatarGroup extends WarElement {
  static development = false;
  static override properties = {
    label: { reflect: true },
    layout: { reflect: true },
    overlap: { type: Number, reflect: true },
    spacing: { reflect: true },
    wrap: { type: Boolean, reflect: true },
    size: { reflect: true },
    max: { type: Number, reflect: true },
    overflowLabel: { attribute: 'overflow-label' },
    addButton: { type: Boolean, attribute: 'add-button', reflect: true },
    addLabel: { attribute: 'add-label' },
    capacity: { type: Number, reflect: true },
    selectionMode: { attribute: 'selection-mode', reflect: true },
    maxSelected: { type: Number, attribute: 'max-selected', reflect: true },
    disabled: { type: Boolean, reflect: true },
    items: { attribute: false },
    fields: { attribute: false },
    count: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    reducedMotion,
    css`
      :host {
        display: block;
        --war-avatar-size: 2.5rem;
      }
      :host([layout='stack']) {
        display: inline-block;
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
      [part='base'] {
        display: flex;
        align-items: center;
        min-inline-size: 0;
        margin: 0;
        padding: 0;
        --war-avatar-group-gap: var(--war-space-sm);
      }
      :host([spacing='none']) [part='base'] {
        --war-avatar-group-gap: 0;
      }
      :host([spacing='xs']) [part='base'] {
        --war-avatar-group-gap: var(--war-space-xs);
      }
      :host([spacing='md']) [part='base'] {
        --war-avatar-group-gap: var(--war-space-md);
      }
      :host([spacing='lg']) [part='base'] {
        --war-avatar-group-gap: var(--war-space-lg);
      }
      :host([layout='row']) [part='base'],
      :host([layout='grid']) [part='base'],
      :host([layout='list']) [part='base'] {
        gap: var(--war-avatar-group-gap);
      }
      :host([layout='row'][wrap]) [part='base'] {
        flex-wrap: wrap;
      }
      :host([layout='grid']) [part='base'] {
        display: grid;
        grid-template-columns: repeat(
          auto-fill,
          minmax(var(--war-avatar-size), max-content)
        );
        align-items: start;
      }
      :host([layout='list']) [part='base'] {
        flex-direction: column;
        align-items: flex-start;
      }
      ::slotted([data-war-overflow]) {
        display: none !important;
      }
      :host([layout='stack']) ::slotted(*) {
        border-radius: var(--war-radius-full);
        box-shadow: 0 0 0 2px var(--war-color-surface);
      }
      :host([layout='stack']) ::slotted(:not([data-war-first])),
      :host([layout='stack']) .extra {
        margin-inline-start: calc(
          var(--war-avatar-size) * var(--war-avatar-group-overlap) * -1
        );
      }
      :host([layout='stack']) .extra {
        box-shadow: 0 0 0 2px var(--war-color-surface);
      }
      .extra {
        display: flex;
        position: relative;
        flex: none;
        border-radius: var(--war-radius-full);
      }
      [part='overflow'],
      [part='add'] {
        inline-size: var(--war-avatar-size);
        block-size: var(--war-avatar-size);
        padding: 0;
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-full);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font: inherit;
        font-size: calc(var(--war-avatar-size) * 0.34);
        font-weight: var(--war-font-weight-semibold);
        line-height: 1;
        cursor: pointer;
      }
      @media (hover: hover) {
        [part='overflow']:not([aria-disabled='true']):hover,
        [part='add']:not([aria-disabled='true']):hover {
          background: color-mix(
            in srgb,
            currentColor 12%,
            var(--war-color-surface)
          );
        }
      }
      [part='add'] {
        border-style: dashed;
      }
      [aria-disabled='true'] {
        cursor: not-allowed;
        opacity: 0.5;
      }
      @media (forced-colors: active) {
        [part='overflow'],
        [part='add'] {
          border-color: ButtonText;
        }
        [aria-disabled='true'] {
          color: GrayText;
          border-color: GrayText;
        }
      }
      @media print {
        [part='add'] {
          display: none;
        }
      }
    `,
  ];

  declare label: string;
  declare layout: WarAvatarGroupLayout;
  declare overlap: number;
  declare spacing: WarAvatarGroupSpacing;
  declare wrap: boolean;
  declare size: WarAvatarSize;
  declare max: number;
  declare overflowLabel: string;
  declare addButton: boolean;
  declare addLabel: string;
  declare capacity: number;
  declare selectionMode: WarAvatarGroupSelectionMode;
  declare maxSelected: number;
  declare disabled: boolean;
  declare items: readonly WarAvatarGroupItem[] | undefined;
  declare fields: WarAvatarGroupFields;
  declare private count: number;

  private readonly disabledByGroup = new WeakSet<WarAvatar>();

  constructor() {
    super();
    this.label = '';
    this.layout = 'stack';
    this.overlap = DEFAULT_OVERLAP;
    this.spacing = 'sm';
    this.wrap = false;
    this.size = 'md';
    this.max = 0;
    this.overflowLabel = '{count} more';
    this.addButton = false;
    this.addLabel = 'Add person';
    this.capacity = 0;
    this.selectionMode = 'none';
    this.maxSelected = 0;
    this.disabled = false;
    this.items = undefined;
    this.fields = { name: 'name', value: 'id', src: 'src', status: 'status', label: 'name', subtitle: 'subtitle' };
    this.count = 0;
  }

  /** The avatars of the group, in document order. */
  get avatars(): WarAvatar[] {
    return [...this.children].filter(
      (child): child is WarAvatar => child.localName === 'war-avatar',
    );
  }

  /** Number of avatars hidden by `max` (0 when unlimited). */
  get hiddenCount(): number {
    const max = toCount(this.max);
    return max > 0 ? Math.max(0, this.count - max) : 0;
  }

  /** Values of the selected avatars, in document order. */
  get value(): string[] {
    return this.avatars
      .filter((avatar) => avatar.selected)
      .map((avatar) => avatar.resolvedValue);
  }

  /** True when `capacity` is set and reached. */
  get full(): boolean {
    const capacity = toCount(this.capacity);
    return capacity > 0 && this.count >= capacity;
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('war-select', this.handleSelect);
    this.addEventListener('keydown', this.handleArrowNavigation);
    this.disposables.add(() =>
      this.removeEventListener('war-select', this.handleSelect),
    );
    this.disposables.add(() => this.removeEventListener('keydown', this.handleArrowNavigation));
  }

  private readonly handleArrowNavigation = (event: KeyboardEvent): void => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const target = event.target;
    const avatars = this.avatars.filter((avatar) => !avatar.disabled && !avatar.hasAttribute('data-war-overflow'));
    const index = avatars.findIndex((avatar) => avatar === target);
    if (index < 0 || avatars.length < 2) return;
    const explicitDirection = this.getAttribute('dir')?.toLowerCase();
    const direction = explicitDirection === 'rtl' || explicitDirection === 'ltr'
      ? explicitDirection
      : getComputedStyle(this).direction || this.ownerDocument.documentElement.dir || 'ltr';
    const forward = (event.key === 'ArrowRight') !== (direction === 'rtl');
    const next = avatars[(index + (forward ? 1 : -1) + avatars.length) % avatars.length];
    event.preventDefault();
    next?.focus();
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('layout'))
      this.layout = enumOr(this.layout, LAYOUTS, 'stack');
    if (changed.has('spacing'))
      this.spacing = enumOr(this.spacing, SPACINGS, 'sm');
    if (changed.has('size')) this.size = enumOr(this.size, SIZES, 'md');
    if (changed.has('selectionMode'))
      this.selectionMode = enumOr(this.selectionMode, SELECTION_MODES, 'none');
    if (changed.has('overlap'))
      this.overlap = clamp(this.overlap, 0, MAX_OVERLAP, DEFAULT_OVERLAP);
    if (changed.has('max')) this.max = toCount(this.max);
    if (changed.has('capacity')) this.capacity = toCount(this.capacity);
    if (changed.has('maxSelected'))
      this.maxSelected = toCount(this.maxSelected);
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('items') || changed.has('fields')) this.syncItemAvatars();
    this.syncAvatars(changed.has('selectionMode'));
    if (
      !this.label.trim() &&
      !this.hasAttribute('aria-label') &&
      !this.hasAttribute('aria-labelledby')
    ) {
      devWarn(
        'war-avatar-group',
        'an avatar group needs a label as its accessible name.',
        WarAvatarGroup.development || isDevMode(),
      );
    }
  }

  /** Creates or updates the data-backed avatars while reusing existing nodes by index. */
  private syncItemAvatars(): void {
    const existing = [...this.children].filter(
      (child): child is WarAvatar => child.localName === 'war-avatar' && child.hasAttribute('data-war-item'),
    );
    if (this.items === undefined) {
      existing.forEach((avatar) => avatar.remove());
      return;
    }
    const fields = this.fields ?? {};
    this.items.forEach((item, index) => {
      const avatar = existing[index] ?? this.ownerDocument.createElement('war-avatar') as WarAvatar;
      avatar.setAttribute('data-war-item', '');
      const textValue = (value: unknown): string | undefined =>
        typeof value === 'string' || typeof value === 'number' ? String(value) : undefined;
      const record = item && typeof item === 'object' ? item : {};
      const assign = (property: 'name' | 'value' | 'src' | 'label' | 'subtitle', field: string | undefined) => {
        avatar[property] = field ? textValue(record[field]) : undefined;
      };
      assign('name', fields.name);
      assign('value', fields.value);
      assign('src', fields.src);
      const status = fields.status ? record[fields.status] : undefined;
      avatar.status = typeof status === 'string' && ['online', 'away', 'busy', 'offline'].includes(status)
        ? status as NonNullable<WarAvatar['status']>
        : undefined;
      assign('label', fields.label);
      assign('subtitle', fields.subtitle);
      if (!avatar.isConnected) this.append(avatar);
    });
    existing.slice(this.items.length).forEach((avatar) => avatar.remove());
  }

  /** Pushes group state (size, limit, selection mode, disabled) into the avatars. */
  private syncAvatars(modeChanged: boolean): void {
    const avatars = this.avatars;
    const max = toCount(this.max);
    let first = true;
    avatars.forEach((avatar, index) => {
      const hidden = max > 0 && index >= max;
      avatar.toggleAttribute('data-war-overflow', hidden);
      avatar.toggleAttribute('data-war-first', !hidden && first);
      if (!hidden) first = false;
      const role = avatar.getAttribute('role');
      if (role === null || role === 'img') {
        if (role === 'img') avatar.removeAttribute('aria-label');
        avatar.setAttribute('role', 'listitem');
        avatar.removeAttribute('aria-hidden');
        avatar.requestUpdate();
      }
      if (avatar.getAttribute('role') === 'listitem') {
        avatar.setAttribute('aria-posinset', String(index + 1));
        avatar.setAttribute('aria-setsize', String(avatars.length));
      }
      avatar.size = this.size;
      if (this.selectionMode !== 'none') avatar.selectable = true;
      else if (modeChanged && this.hasUpdated) avatar.selectable = false;
      if (this.disabled) {
        if (!avatar.disabled) this.disabledByGroup.add(avatar);
        avatar.disabled = true;
      } else if (this.disabledByGroup.has(avatar)) {
        this.disabledByGroup.delete(avatar);
        avatar.disabled = false;
      }
    });
    if (this.selectionMode === 'single') {
      const selected = avatars.filter((avatar) => avatar.selected);
      selected.slice(1).forEach((avatar) => (avatar.selected = false));
    }
    if (this.count !== avatars.length) this.count = avatars.length;
  }

  private readonly handleSlotChange = (): void => {
    this.syncAvatars(false);
  };

  private readonly handleSelect = (event: Event): void => {
    const target = event.target;
    const mode = this.selectionMode;
    if (
      mode === 'none' ||
      !(target instanceof HTMLElement) ||
      target.parentElement !== this ||
      target.localName !== 'war-avatar'
    )
      return;
    const { selected, value } = (event as CustomEvent<WarAvatarSelectDetail>)
      .detail;
    const current = this.value;
    let next: string[];
    if (mode === 'single') {
      next = selected ? [value] : [];
    } else if (selected) {
      if (this.maxSelected > 0 && current.length >= this.maxSelected) {
        event.preventDefault();
        return;
      }
      next = [...current, value];
    } else {
      next = current.filter((item) => item !== value);
    }
    if (mode === 'single' && selected)
      this.avatars.forEach((avatar) => {
        if (avatar !== target) avatar.selected = false;
      });
    this.emit('selection-change', { value: next, mode });
  };

  /** Clears the selection programmatically (no event). */
  reset(): void {
    this.avatars.forEach((avatar) => (avatar.selected = false));
  }

  private activateOverflow(): void {
    const hidden = this.avatars.slice(toCount(this.max));
    this.emit('overflow', {
      count: hidden.length,
      names: hidden.map((avatar) => avatar.name),
      values: hidden.map((avatar) => avatar.resolvedValue),
    });
  }

  private activateAdd(): void {
    if (this.disabled || this.full) return;
    this.emit('add', {});
  }

  override render() {
    const hidden = this.hiddenCount;
    const counter = hidden > MAX_COUNTER ? `${MAX_COUNTER}+` : String(hidden);
    const addDisabled = this.disabled || this.full;
    return html`<div
      part="base"
      role="list"
      aria-label=${ifDefined(this.label || undefined)}
      style=${styleMap({
        '--war-avatar-group-overlap': String(this.overlap / 100),
      })}
    >
      <slot @slotchange=${this.handleSlotChange}></slot>
      ${
        hidden > 0
          ? html`<span class="extra" role="listitem"
              ><button
                part="overflow"
                type="button"
                aria-label=${this.overflowLabel.replace(
                  '{count}',
                  hidden.toLocaleString(),
                )}
                @click=${() => this.activateOverflow()}
              >
                +${counter}
              </button></span
            >`
          : nothing
      }
      ${
        this.addButton
          ? html`<span class="extra" role="listitem"
              ><button
                part="add"
                type="button"
                aria-label=${this.addLabel}
                aria-disabled=${addDisabled ? 'true' : 'false'}
                tabindex=${addDisabled ? '-1' : '0'}
                @click=${() => this.activateAdd()}
              >
                <span aria-hidden="true">+</span>
              </button></span
            >`
          : nothing
      }
    </div>`;
  }
}

defineWarElement('avatar-group', WarAvatarGroup);
