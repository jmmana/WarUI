import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { forcedColors, reducedMotion } from '../../base/styles.js';
import { WarElement } from '../../base/war-element.js';

/** Property name (dot paths allowed) or function that reads a field of an option. */
export type WarSelectAccessor =
  string | ((option: unknown, index: number) => unknown);

/** Detail of `war-change`. */
export interface WarSelectChangeDetail {
  value: unknown;
  previousValue: unknown;
  option: unknown;
  previousOption: unknown;
  reason: 'select' | 'reset';
  source: 'pointer' | 'keyboard' | 'programmatic';
}

interface Item {
  option: unknown;
  value: unknown;
  label: string;
  key: unknown;
  disabled: boolean;
  group: string;
}

let nextId = 0;

function read(
  option: unknown,
  accessor: WarSelectAccessor,
  index: number,
): unknown {
  if (typeof accessor === 'function') return accessor(option, index);
  return accessor
    .split('.')
    .reduce<unknown>(
      (value, key) => (value as Record<string, unknown> | undefined)?.[key],
      option,
    );
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const same = (a: unknown, b: unknown): boolean => a === b || Object.is(a, b);

/**
 * Single-value dropdown select with a listbox popup, native form participation and full keyboard support.
 *
 * `options` accepts strings, numbers, objects, or groups shaped `{ label, options }`.
 * Set `value` to control the selection (the display only changes when the property changes);
 * use `default-value` to let the element own it. `null` means no selection unless an option has that value.
 *
 * @tag war-select
 * @fires {CustomEvent<WarSelectChangeDetail>} war-change - The user chose another option.
 * @fires {CustomEvent<void>} war-open - The list opened.
 * @fires {CustomEvent<void>} war-close - The list closed.
 * @csspart label - Visible label.
 * @csspart trigger - The combobox button.
 * @csspart value - Text of the selected option.
 * @csspart placeholder - Text shown while nothing is selected.
 * @csspart listbox - The popup list.
 * @csspart group-label - Heading of a group.
 * @csspart option - One option.
 * @csspart hint - Helper text.
 * @csspart error - Error message.
 */
export class WarSelect extends WarElement {
  static readonly formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = {
    mode: 'open',
    delegatesFocus: true,
  };
  static override properties = {
    options: { attribute: false },
    value: { attribute: false },
    defaultValue: { attribute: 'default-value' },
    placeholder: {},
    label: {},
    hint: {},
    error: {},
    name: { reflect: true },
    size: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    optionValue: { attribute: 'option-value' },
    optionLabel: { attribute: 'option-label' },
    optionKey: { attribute: 'option-key' },
    optionDisabled: { attribute: 'option-disabled' },
    groupBy: { attribute: 'group-by' },
    hostLabel: { attribute: 'aria-label' },
    labelledBy: { attribute: 'aria-labelledby' },
    describedBy: { attribute: 'aria-describedby' },
    hostInvalid: { attribute: 'aria-invalid' },
    open: { state: true },
    active: { state: true },
    formDisabled: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    reducedMotion,
    forcedColors,
    css`
      :host {
        display: inline-block;
        position: relative;
        min-inline-size: 12rem;
        font-size: var(--war-font-size-md);
      }
      :host([hidden]),
      [hidden] {
        display: none !important;
      }
      :host([size='sm']) {
        font-size: var(--war-font-size-sm);
        --war-select-block-size: calc(var(--war-control-block-size) * 0.8);
      }
      :host([size='lg']) {
        font-size: var(--war-font-size-lg);
        --war-select-block-size: calc(var(--war-control-block-size) * 1.2);
      }
      [part='label'] {
        display: block;
        margin-block-end: var(--war-space-xs);
      }
      .control {
        position: relative;
      }
      [part='trigger'] {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-xs);
        inline-size: 100%;
        min-block-size: var(
          --war-select-block-size,
          var(--war-control-block-size)
        );
        padding-inline: var(--war-control-padding-inline);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font: inherit;
        text-align: start;
        cursor: pointer;
      }
      [part='trigger'][aria-invalid='true'] {
        border-color: var(--war-color-danger);
      }
      [part='trigger']:disabled {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: not-allowed;
      }
      [part='placeholder'] {
        color: var(--war-color-on-surface-muted);
      }
      [part='listbox'] {
        position: absolute;
        inset-inline: 0;
        inset-block-start: 100%;
        z-index: 10;
        max-block-size: var(--war-select-max-height, 16rem);
        margin-block: var(--war-space-xs);
        overflow-y: auto;
        overscroll-behavior: contain;
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        box-shadow: var(--war-elevation-md);
      }
      [part='group-label'] {
        padding: var(--war-space-xs) var(--war-control-padding-inline);
        font-size: var(--war-font-size-sm);
        font-weight: var(--war-font-weight-semibold);
        color: var(--war-color-on-surface-muted);
      }
      [part~='option'] {
        padding: var(--war-space-xs) var(--war-control-padding-inline);
        white-space: pre-wrap;
        cursor: pointer;
      }
      [part~='option'][aria-selected='true'] {
        font-weight: var(--war-font-weight-semibold);
      }
      [part~='option'][data-active] {
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
      }
      [part~='option'][aria-disabled='true'] {
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='hint'],
      [part='error'] {
        margin-block-start: var(--war-space-xs);
        font-size: var(--war-font-size-sm);
      }
      [part='error'] {
        color: var(--war-color-danger);
      }
    `,
  ];

  /** Strings, numbers, option objects, or `{ label, options }` groups. */
  declare options: readonly unknown[];
  /** Selected value. Leave `undefined` for uncontrolled use. */
  declare value: unknown;
  declare defaultValue: unknown;
  declare placeholder: string;
  declare label: string;
  declare hint: string;
  declare error: string;
  declare name: string;
  declare size: 'sm' | 'md' | 'lg';
  declare disabled: boolean;
  declare readonly: boolean;
  declare required: boolean;
  declare invalid: boolean;
  declare optionValue:
    string | ((option: unknown, index: number) => unknown) | undefined;
  declare optionLabel: string | ((option: unknown, index: number) => unknown);
  declare optionKey:
    string | ((option: unknown, index: number) => unknown) | undefined;
  declare optionDisabled:
    string | ((option: unknown, index: number) => unknown);
  declare groupBy: string | ((option: unknown, index: number) => unknown);
  declare private hostLabel: string | null;
  declare private labelledBy: string | null;
  declare private describedBy: string | null;
  declare private hostInvalid: string | null;
  declare private open: boolean;
  declare private active: number;
  declare private formDisabled: boolean;

  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
  private readonly uid = `war-select-${++nextId}`;
  private items: Item[] = [];
  private inner: unknown = null;
  private controlled = false;
  private typed = '';
  private typedTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super();
    this.options = [];
    this.value = undefined;
    this.defaultValue = undefined;
    this.placeholder = '';
    this.label = '';
    this.hint = '';
    this.error = '';
    this.name = '';
    this.size = 'md';
    this.disabled = false;
    this.readonly = false;
    this.required = false;
    this.invalid = false;
    this.optionValue = undefined;
    this.optionLabel = 'label';
    this.optionKey = undefined;
    this.optionDisabled = 'disabled';
    this.groupBy = 'group';
    this.hostLabel = null;
    this.labelledBy = null;
    this.describedBy = null;
    this.hostInvalid = null;
    this.open = false;
    this.active = -1;
    this.formDisabled = false;
  }

  /** The value currently displayed, or `null`. */
  getValue(): unknown {
    const value = this.controlled || !this.hasUpdated ? this.value : this.inner;
    return value === undefined ? (this.defaultValue ?? null) : value;
  }

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }

  get validity(): ValidityState | undefined {
    return this.internals?.validity;
  }

  get validationMessage(): string {
    return this.internals?.validationMessage ?? '';
  }

  checkValidity(): boolean {
    return this.internals?.checkValidity?.() ?? !this.missing;
  }

  reportValidity(): boolean {
    return this.internals?.reportValidity?.() ?? !this.missing;
  }

  show(): void {
    if (this.locked || this.open) return;
    const selected = this.items.indexOf(this.selected!);
    this.active =
      selected >= 0 && !this.items[selected]!.disabled
        ? selected
        : this.edge(1);
    this.open = true;
    document.addEventListener('pointerdown', this.onOutside, true);
    this.emit('open', undefined);
  }

  hide(): void {
    if (!this.open) return;
    this.open = false;
    document.removeEventListener('pointerdown', this.onOutside, true);
    this.emit('close', undefined);
  }

  formResetCallback(): void {
    const next = this.defaultValue ?? null;
    if (!same(next, this.getValue()))
      this.commit(next, 'reset', 'programmatic');
  }

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(() => {
      clearTimeout(this.typedTimer);
      document.removeEventListener('pointerdown', this.onOutside, true);
      this.open = false;
    });
  }

  private get locked(): boolean {
    return this.disabled || this.formDisabled || this.readonly;
  }

  private get selected(): Item | undefined {
    const value = this.getValue();
    return this.items.find((item) => same(item.value, value));
  }

  private get missing(): boolean {
    const value = this.getValue();
    return this.required && (value === null || value === '');
  }

  private normalize(): Item[] {
    const flat: { option: unknown; group: string; disabled: boolean }[] = [];
    for (const [index, entry] of (this.options ?? []).entries()) {
      if (isRecord(entry) && Array.isArray(entry.options)) {
        for (const option of entry.options as unknown[])
          flat.push({
            option,
            group: String(entry.label ?? ''),
            disabled: Boolean(entry.disabled),
          });
      } else {
        const group = isRecord(entry) ? read(entry, this.groupBy, index) : '';
        flat.push({
          option: entry,
          group: typeof group === 'string' ? group : '',
          disabled: false,
        });
      }
    }
    const items = flat.map(({ option, group, disabled }, index): Item => {
      if (!isRecord(option))
        return {
          option,
          value: option,
          label: String(option),
          key: option,
          disabled,
          group,
        };
      let value: unknown = option;
      if (this.optionValue !== undefined)
        value = read(option, this.optionValue, index);
      else if ('value' in option) value = option.value;
      const label = read(option, this.optionLabel, index);
      if (label === undefined)
        devWarn('war-select', `option ${index} has no label.`);
      return {
        option,
        value,
        label: String(label ?? ''),
        key: this.optionKey ? read(option, this.optionKey, index) : value,
        disabled: disabled || Boolean(read(option, this.optionDisabled, index)),
        group,
      };
    });
    // Keep each group together, in order of first appearance.
    const order = [...new Set(items.map((item) => item.group))];
    return order.flatMap((group) => items.filter((i) => i.group === group));
  }

  private commit(
    next: unknown,
    reason: 'select' | 'reset',
    source: 'pointer' | 'keyboard' | 'programmatic',
  ): void {
    const previousValue = this.getValue();
    const find = (value: unknown): unknown =>
      this.items.find((item) => same(item.value, value))?.option ?? null;
    if (!this.controlled) {
      this.inner = next;
      this.requestUpdate();
    }
    this.emit<WarSelectChangeDetail>('change', {
      value: next,
      previousValue,
      option: find(next),
      previousOption: find(previousValue),
      reason,
      source,
    });
  }

  private choose(index: number, source: 'pointer' | 'keyboard'): void {
    const item = this.items[index];
    if (!item || item.disabled || this.locked) return;
    this.hide();
    this.focusTrigger();
    if (!same(item.value, this.getValue()))
      this.commit(item.value, 'select', source);
  }

  private focusTrigger(): void {
    this.renderRoot.querySelector<HTMLElement>('[part=trigger]')?.focus();
  }

  private edge(step: 1 | -1): number {
    return this.step(step === 1 ? -1 : this.items.length, step);
  }

  private step(from: number, step: 1 | -1): number {
    for (let i = from + step; i >= 0 && i < this.items.length; i += step)
      if (!this.items[i]!.disabled) return i;
    return from >= 0 && from < this.items.length ? from : -1;
  }

  private typeahead(char: string): void {
    clearTimeout(this.typedTimer);
    this.typedTimer = setTimeout(() => (this.typed = ''), 500);
    this.typed += char.toLocaleLowerCase();
    // Repeating one character cycles through the options starting with it.
    const cycle = [...this.typed].every((c) => c === this.typed[0]);
    const query = cycle ? this.typed[0]! : this.typed;
    const from = this.open ? this.active : this.items.indexOf(this.selected!);
    const start = cycle ? from + 1 : Math.max(from, 0);
    const count = this.items.length;
    for (let offset = 0; offset < count; offset++) {
      const index = (start + offset) % count;
      const item = this.items[index]!;
      if (item.disabled || !item.label.toLocaleLowerCase().startsWith(query))
        continue;
      this.show();
      this.active = index;
      return;
    }
  }

  private readonly onOutside = (event: Event): void => {
    if (!event.composedPath().includes(this)) this.hide();
  };

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (this.locked || event.isComposing) return;
    const { key } = event;
    const printable =
      key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
    if (printable && (key !== ' ' || this.typed)) {
      event.preventDefault();
      this.typeahead(key);
      return;
    }
    if (!this.open) {
      if (!['ArrowDown', 'ArrowUp', 'Enter', ' ', 'Home', 'End'].includes(key))
        return;
      event.preventDefault();
      this.show();
      if (key === 'Home') this.active = this.edge(1);
      if (key === 'End') this.active = this.edge(-1);
      return;
    }
    if (key === 'Tab') {
      this.hide();
      return;
    }
    if (key === 'Escape') {
      event.stopPropagation();
      this.hide();
      this.focusTrigger();
    } else if (key === 'ArrowDown') this.active = this.step(this.active, 1);
    else if (key === 'ArrowUp') this.active = this.step(this.active, -1);
    else if (key === 'Home') this.active = this.edge(1);
    else if (key === 'End') this.active = this.edge(-1);
    else if (key === 'Enter' || key === ' ')
      this.choose(this.active, 'keyboard');
    else return;
    event.preventDefault();
  };

  private readonly onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    if (next && next !== this && !this.renderRoot.contains(next)) this.hide();
  };

  /** Text of light-DOM elements referenced by id, which shadow ARIA cannot point at. */
  private textOf(ids: string | null): string {
    const root = this.getRootNode() as Document | ShadowRoot;
    return (ids ?? '')
      .split(/\s+/)
      .map((id) => (id ? root.getElementById?.(id)?.textContent : ''))
      .join(' ')
      .trim();
  }

  private get accessibleName(): string {
    const labels = [...(this.internals?.labels ?? [])];
    return (
      this.textOf(this.labelledBy) ||
      this.hostLabel ||
      this.label ||
      labels.map((node) => node.textContent?.trim()).join(' ')
    );
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (!this.hasUpdated) {
      this.controlled = this.value !== undefined;
      this.inner = this.defaultValue ?? null;
    } else if (changed.has('value') && this.value !== undefined) {
      this.controlled = true;
    }
    this.items = this.normalize();
    if (this.locked) this.hide();
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    const value = this.getValue();
    const disabled = this.disabled || this.formDisabled;
    this.internals?.setFormValue?.(
      disabled ? null : value === null ? '' : String(value),
    );
    const anchor =
      this.renderRoot.querySelector<HTMLElement>('[part=trigger]') ?? undefined;
    if (this.error)
      this.internals?.setValidity?.({ customError: true }, this.error, anchor);
    else if (this.missing)
      this.internals?.setValidity?.(
        { valueMissing: true },
        'Please select an option.',
        anchor,
      );
    else this.internals?.setValidity?.({});
    if (this.open && this.active >= 0)
      this.renderRoot
        .querySelector(`#${this.uid}-option-${this.active}`)
        ?.scrollIntoView?.({ block: 'nearest' });
  }

  private renderOption(item: Item, index: number) {
    return html`<div
      part="option"
      role="option"
      id="${this.uid}-option-${index}"
      aria-selected=${same(item.value, this.getValue()) ? 'true' : 'false'}
      aria-disabled=${item.disabled ? 'true' : nothing}
      ?data-active=${index === this.active}
      @pointermove=${() => !item.disabled && (this.active = index)}
      @mousedown=${(event: Event) => event.preventDefault()}
      @click=${() => this.choose(index, 'pointer')}
    >
      ${item.label}
    </div>`;
  }

  private renderList() {
    const groups = [...new Set(this.items.map((item) => item.group))];
    return groups.map((group, g) => {
      const rows = this.items.map((item, index) =>
        item.group === group ? this.renderOption(item, index) : nothing,
      );
      if (!group) return rows;
      const id = `${this.uid}-group-${g}`;
      return html`<div role="group" aria-labelledby=${id}>
        <div part="group-label" role="presentation" id=${id}>${group}</div>
        ${rows}
      </div>`;
    });
  }

  override render() {
    const selected = this.selected;
    const value = this.getValue();
    const empty = !selected && (value === null || value === '');
    const invalid =
      this.invalid ||
      Boolean(this.error) ||
      (this.hostInvalid !== null && this.hostInvalid !== 'false');
    const description = [this.textOf(this.describedBy), this.hint]
      .filter(Boolean)
      .join(' ');
    const name = this.accessibleName;
    // A value without a matching option stays visible instead of being dropped.
    const text = selected
      ? selected.label
      : empty || isRecord(value)
        ? ''
        : String(value);
    return html`
      ${
        this.label
          ? html`<span part="label" @click=${() => this.focusTrigger()}
              >${this.label}</span
            >`
          : nothing
      }
      <div class="control" @focusout=${this.onFocusOut}>
        <button
          part="trigger"
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded=${this.open ? 'true' : 'false'}
          aria-controls="${this.uid}-listbox"
          aria-activedescendant=${
            this.open && this.active >= 0
              ? `${this.uid}-option-${this.active}`
              : nothing
          }
          aria-label=${name || nothing}
          aria-describedby=${description ? `${this.uid}-hint` : nothing}
          aria-invalid=${invalid ? 'true' : nothing}
          aria-errormessage=${this.error ? `${this.uid}-error` : nothing}
          aria-required=${this.required ? 'true' : nothing}
          aria-readonly=${this.readonly ? 'true' : nothing}
          ?disabled=${this.disabled || this.formDisabled}
          ?data-empty=${empty}
          @click=${() => (this.open ? this.hide() : this.show())}
          @keydown=${this.onKeydown}
        >
          ${
            empty
              ? html`<span part="placeholder">${this.placeholder}</span>`
              : html`<span part="value">${text}</span>`
          }
          <span aria-hidden="true">▾</span>
        </button>
        <div
          part="listbox"
          role="listbox"
          tabindex="-1"
          id="${this.uid}-listbox"
          aria-label=${name || nothing}
          ?hidden=${!this.open}
        >
          ${this.renderList()}
        </div>
      </div>
      <div part="hint" id="${this.uid}-hint" ?hidden=${!this.hint}>
        ${description}
      </div>
      <div part="error" id="${this.uid}-error" ?hidden=${!this.error}>
        ${this.error}
      </div>
    `;
  }
}

defineWarElement('select', WarSelect);
