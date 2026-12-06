import { css, html, nothing } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';

export type WarCheckboxCause =
  'pointer' | 'keyboard' | 'programmatic' | 'reset';
export interface WarCheckboxChangeDetail {
  checked: boolean;
  indeterminate: boolean;
  value: string;
  previousChecked: boolean;
  previousIndeterminate: boolean;
  cause: WarCheckboxCause;
}

const booleanValue = (value: unknown): boolean => {
  if (typeof value === 'boolean') return value;
  if (value === null || value === undefined || value === '' || value === 0)
    return false;
  if (value === 'false' || value === '0') return false;
  if (typeof value === 'string' || typeof value === 'number')
    return Boolean(value);
  devWarn(
    'war-checkbox',
    'checked values should be boolean, string, or number; coercing to boolean.',
  );
  return Boolean(value);
};

/**
 * Accessible binary checkbox with an optional mixed state and native form participation.
 * @tag war-checkbox
 * @fires {CustomEvent<WarCheckboxChangeDetail>} war-input - Cancelable user input request.
 * @fires {CustomEvent<WarCheckboxChangeDetail>} war-change - State transition after it is applied, or controlled request.
 * @slot label - Rich checkbox label content.
 */
export class WarCheckbox extends WarElement {
  static readonly formAssociated = true;
  static override properties = {
    checked: { type: Boolean, noAccessor: true, reflect: true },
    defaultChecked: { type: Boolean, attribute: 'default-checked' },
    indeterminate: { type: Boolean, noAccessor: true, reflect: true },
    controlled: { type: Boolean, reflect: true },
    value: {
      converter: { fromAttribute: (value: string | null) => value ?? 'on' },
    },
    name: { type: String, reflect: true },
    label: { type: String },
    labelPosition: { type: String, attribute: 'label-position', reflect: true },
    description: { type: String },
    required: { type: Boolean, reflect: true },
    hideLabel: { type: Boolean, attribute: 'hide-label', reflect: true },
    ariaLabel: { type: String, attribute: 'aria-label' },
    ariaDescribedBy: { type: String, attribute: 'aria-describedby' },
    labelWrap: { type: Boolean, attribute: 'label-wrap', reflect: true },
    align: { type: String, reflect: true },
    layout: { type: String, reflect: true },
    helperText: { type: String, attribute: 'helper-text' },
    error: { type: String },
    size: { type: String, reflect: true },
    shape: { type: String, reflect: true },
    color: { type: String, reflect: true },
    density: { type: String, reflect: true },
    checkedIcon: { type: String, attribute: 'checked-icon' },
    indeterminateIcon: { type: String, attribute: 'indeterminate-icon' },
    variant: { type: String, reflect: true },
    focusRing: { type: Boolean, attribute: 'focus-ring', reflect: true },
    animated: { type: Boolean, reflect: true },
    animationDuration: {
      type: Number,
      attribute: 'animation-duration',
      reflect: true,
    },
    invalid: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    persist: { type: Boolean, reflect: true },
    storageKey: { type: String, attribute: 'storage-key' },
    triState: { type: Boolean, attribute: 'tri-state' },
    cycleOrder: { type: String, attribute: 'cycle-order' },
  };

  static override styles = css`
    :host {
      display: inline-block;
      color: inherit;
    }
    [part='row'] {
      display: flex;
      align-items: flex-start;
      gap: var(--war-checkbox-gap, var(--war-space-sm, 0.5rem));
      max-inline-size: 100%;
    }
    :host([label-position='start']) [part='row'] {
      flex-direction: row-reverse;
    }
    :host([align='center']) [part='row'] {
      align-items: center;
    }
    [part='content'] {
      display: flex;
      flex: 1 1 auto;
      flex-direction: column;
      gap: var(--war-space-2xs, 0.125rem);
      min-inline-size: 0;
    }
    :host([layout='inline']) [part='content'] {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: baseline;
      column-gap: var(--war-space-sm, 0.5rem);
    }
    [part='label'] {
      display: block;
      min-inline-size: 0;
      overflow-wrap: anywhere;
      cursor: pointer;
    }
    :host(:not([label-wrap])) [part='label'] {
      white-space: nowrap;
      overflow-wrap: normal;
    }
    [part='description'],
    [part='helper'],
    [part='error'] {
      display: block;
      min-inline-size: 0;
      overflow-wrap: anywhere;
    }
    [part='description'],
    [part='helper'] {
      color: var(--war-color-text-subtle, GrayText);
      font-size: 0.9em;
    }
    [part='required'] {
      color: var(--war-checkbox-required, currentColor);
      margin-inline-start: 0.2em;
    }
    [part='error'] {
      color: var(--war-color-danger, currentColor);
    }
    .visually-hidden {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }
    [part='control'] {
      display: inline-flex;
      align-items: center;
      gap: var(--war-space-sm, 0.5rem);
      min-inline-size: 24px;
      min-block-size: 24px;
      padding: 0;
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      cursor: pointer;
      transition: color var(--war-checkbox-motion, 120ms) ease;
    }
    :host([focus-ring]) [part='control']:focus-visible {
      outline: 2px solid var(--war-color-focus, currentColor);
      outline-offset: 2px;
    }
    [part='indicator'] {
      display: inline-grid;
      place-items: center;
      box-sizing: border-box;
      inline-size: 1.15em;
      block-size: 1.15em;
      border: 1px solid currentColor;
      border-radius: 0.2em;
      font-size: 0.9em;
      line-height: 1;
      transition:
        background-color var(--war-checkbox-motion, 120ms) ease,
        color var(--war-checkbox-motion, 120ms) ease,
        border-color var(--war-checkbox-motion, 120ms) ease,
        transform var(--war-checkbox-motion, 120ms) ease;
    }
    [part='control'][aria-checked='true'] [part='indicator'],
    [part='control'][aria-checked='mixed'] [part='indicator'] {
      background: var(
        --war-checkbox-accent,
        var(--war-color-primary, currentColor)
      );
      color: var(--war-checkbox-on-accent, var(--war-color-on-primary, Canvas));
    }
    [part='control']:not(:disabled):hover [part='indicator'] {
      filter: brightness(0.94);
    }
    :host([size='sm']) [part='indicator'] {
      inline-size: 1em;
      block-size: 1em;
    }
    :host([size='md']) [part='indicator'] {
      inline-size: 1.15em;
      block-size: 1.15em;
    }
    :host([size='lg']) [part='indicator'] {
      inline-size: 1.35em;
      block-size: 1.35em;
    }
    :host([shape='square']) [part='indicator'] {
      border-radius: 0;
    }
    :host([shape='rounded']) [part='indicator'] {
      border-radius: 0.2em;
    }
    :host([shape='circle']) [part='indicator'] {
      border-radius: 50%;
    }
    :host([density='compact']) {
      --war-checkbox-gap: var(--war-space-2xs, 0.25rem);
    }
    :host([density='comfortable']) {
      --war-checkbox-gap: var(--war-space-sm, 0.5rem);
    }
    :host([density='spacious']) {
      --war-checkbox-gap: var(--war-space-md, 0.75rem);
    }
    :host([color='primary']) {
      --war-checkbox-accent: var(--war-color-primary, currentColor);
      --war-checkbox-on-accent: var(--war-color-on-primary, Canvas);
    }
    :host([color='success']) {
      --war-checkbox-accent: var(--war-color-success, currentColor);
      --war-checkbox-on-accent: var(--war-color-on-success, Canvas);
    }
    :host([color='warning']) {
      --war-checkbox-accent: var(--war-color-warning, currentColor);
      --war-checkbox-on-accent: var(--war-color-on-warning, Canvas);
    }
    :host([color='danger']) {
      --war-checkbox-accent: var(--war-color-danger, currentColor);
      --war-checkbox-on-accent: var(--war-color-on-danger, Canvas);
    }
    :host([color='neutral']) {
      --war-checkbox-accent: var(--war-color-text, currentColor);
      --war-checkbox-on-accent: var(--war-color-surface, Canvas);
    }
    :host([variant='outlined']) [part='indicator'] {
      background: transparent;
      color: var(--war-checkbox-accent);
    }
    :host([variant='outlined'])
      [part='control'][aria-checked='true']
      [part='indicator'],
    :host([variant='outlined'])
      [part='control'][aria-checked='mixed']
      [part='indicator'] {
      background: var(--war-checkbox-accent);
      color: var(--war-checkbox-on-accent, Canvas);
    }
    :host([invalid]) [part='indicator'] {
      border-color: var(--war-color-danger, currentColor);
    }
    [part='control'][aria-busy='true'] {
      cursor: progress;
    }
    [part='spinner'] {
      box-sizing: border-box;
      display: inline-block;
      inline-size: 0.8em;
      block-size: 0.8em;
      border: 2px solid currentColor;
      border-inline-end-color: transparent;
      border-radius: 50%;
      animation: war-checkbox-spin 900ms linear infinite;
    }
    @keyframes war-checkbox-spin {
      to {
        transform: rotate(360deg);
      }
    }
    [part='control']:disabled {
      color: GrayText;
      cursor: not-allowed;
    }
    :host([hidden]) {
      display: none;
    }
    @media (prefers-reduced-motion: reduce) {
      [part='control'],
      [part='indicator'] {
        transition-duration: 0ms;
        animation-duration: 0ms !important;
      }
    }
    @media print {
      [part='control'] {
        color: CanvasText;
      }
      [part='indicator'] {
        background: transparent !important;
        color: CanvasText !important;
        box-shadow: none !important;
        font-size: 0;
      }
      [part='control'][aria-checked='true'] [part='indicator']::after {
        content: '✓';
      }
      [part='control'][aria-checked='mixed'] [part='indicator']::after {
        content: '−';
      }
    }
    @media (forced-colors: active) {
      [part='control'][aria-checked='true'] [part='indicator'],
      [part='control'][aria-checked='mixed'] [part='indicator'] {
        border: 2px solid Highlight;
        background: Highlight;
        color: HighlightText;
      }
    }
  `;

  declare defaultChecked: boolean;
  declare controlled: boolean;
  declare value: string;
  declare name: string;
  declare label: string;
  declare labelPosition: 'start' | 'end';
  declare description: string;
  declare required: boolean;
  declare hideLabel: boolean;
  declare ariaLabel: string;
  declare ariaDescribedBy: string;
  declare labelWrap: boolean;
  declare align: 'start' | 'center';
  declare layout: 'inline' | 'stacked';
  declare helperText: string;
  declare error: string;
  declare size: 'sm' | 'md' | 'lg';
  declare shape: 'square' | 'rounded' | 'circle';
  declare color: 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
  declare density: 'compact' | 'comfortable' | 'spacious';
  declare checkedIcon: string;
  declare indeterminateIcon: string;
  declare variant: 'outlined' | 'filled';
  declare focusRing: boolean;
  declare animated: boolean;
  declare animationDuration: number;
  declare invalid: boolean;
  declare loading: boolean;
  declare disabled: boolean;
  declare readOnly: boolean;
  declare persist: boolean;
  declare storageKey: string;
  declare triState: boolean;
  declare cycleOrder: string;

  private internals = this.attachInternals?.();
  private readonly localize = new LocalizeController(this);
  private currentChecked = false;
  private currentIndeterminate = false;
  private initialized = false;
  private formDisabled = false;
  private explicitChecked = false;
  private explicitIndeterminate = false;
  private static instanceCount = 0;
  private readonly labelId = `war-checkbox-label-${++WarCheckbox.instanceCount}`;
  private readonly descriptionId = `war-checkbox-description-${++WarCheckbox.instanceCount}`;
  private readonly helperId = `war-checkbox-helper-${++WarCheckbox.instanceCount}`;
  private readonly errorId = `war-checkbox-error-${++WarCheckbox.instanceCount}`;

  constructor() {
    super();
    this.defaultChecked = false;
    this.controlled = false;
    this.value = 'on';
    this.name = '';
    this.label = '';
    this.labelPosition = 'end';
    this.description = '';
    this.required = false;
    this.hideLabel = false;
    this.ariaLabel = '';
    this.ariaDescribedBy = '';
    this.labelWrap = true;
    this.align = 'start';
    this.layout = 'stacked';
    this.helperText = '';
    this.error = '';
    this.size = 'md';
    this.shape = 'rounded';
    this.color = 'primary';
    this.density = 'comfortable';
    this.checkedIcon = '';
    this.indeterminateIcon = '';
    this.variant = 'filled';
    this.focusRing = true;
    this.animated = true;
    this.animationDuration = 120;
    this.invalid = false;
    this.loading = false;
    this.disabled = false;
    this.readOnly = false;
    this.persist = false;
    this.storageKey = '';
    this.triState = false;
    this.cycleOrder = 'unchecked indeterminate checked';
  }

  get checked(): boolean {
    return this.currentChecked;
  }
  set checked(value: boolean) {
    const old = this.currentChecked;
    this.explicitChecked = true;
    this.currentChecked = booleanValue(value);
    this.requestUpdate('checked', old);
  }
  get indeterminate(): boolean {
    return this.currentIndeterminate;
  }
  set indeterminate(value: boolean) {
    const old = this.currentIndeterminate;
    this.explicitIndeterminate = true;
    this.currentIndeterminate = booleanValue(value);
    this.requestUpdate('indeterminate', old);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.initialized) {
      this.initialized = true;
      if (!this.explicitChecked) this.currentChecked = this.defaultChecked;
      if (this.persist) this.restorePersisted();
    }
  }

  protected override updated(): void {
    this.internals?.setFormValue?.(this.currentFormValue());
    const missing = this.required && !this.checked;
    this.internals?.setValidity?.(
      this.error
        ? { customError: true }
        : missing
          ? { valueMissing: true }
          : {},
      this.error || (missing ? this.localize.message('checkboxRequired') : ''),
    );
    if (this.persist) this.persistState();
  }

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
    this.requestUpdate();
  }
  formResetCallback(): void {
    this.reset();
  }

  check(): void {
    this.setState(true, false, 'programmatic');
  }
  uncheck(): void {
    this.setState(false, false, 'programmatic');
  }
  toggle(): void {
    this.setState(!this.checked, false, 'programmatic');
  }
  setIndeterminate(value = true): void {
    this.setState(this.checked, value, 'programmatic');
  }
  reset(): void {
    this.setState(this.defaultChecked, false, 'reset');
  }
  focus(options?: FocusOptions): void {
    this.renderRoot
      .querySelector<HTMLButtonElement>('[part="control"]')
      ?.focus(options);
  }

  private isDisabled(): boolean {
    return this.disabled || this.formDisabled || this.loading;
  }
  private currentFormValue(): string | null {
    return !this.isDisabled() && this.checked ? this.value : null;
  }
  private detail(
    checked: boolean,
    indeterminate: boolean,
    cause: WarCheckboxCause,
  ): WarCheckboxChangeDetail {
    return {
      checked,
      indeterminate,
      value: this.value,
      previousChecked: this.checked,
      previousIndeterminate: this.indeterminate,
      cause,
    };
  }
  private setState(
    checked: boolean,
    indeterminate: boolean,
    cause: WarCheckboxCause,
  ): void {
    if (this.isDisabled() || (cause !== 'programmatic' && this.readOnly))
      return;
    if (checked === this.checked && indeterminate === this.indeterminate)
      return;
    const detail = this.detail(checked, indeterminate, cause);
    const user = cause === 'pointer' || cause === 'keyboard';
    if (user && !this.emit('input', detail, { cancelable: true })) return;
    if (!this.controlled || !user) {
      this.checked = checked;
      this.indeterminate = indeterminate;
    }
    this.emit('change', detail);
  }
  private activate(cause: 'pointer' | 'keyboard'): void {
    let checked = !this.checked;
    let indeterminate = false;
    if (this.triState) {
      const allowed = this.cycleOrder
        .split(/[ ,]+/)
        .filter((state) =>
          ['unchecked', 'indeterminate', 'checked'].includes(state),
        );
      const order = allowed.length
        ? [...new Set(allowed)]
        : ['unchecked', 'indeterminate', 'checked'];
      const current = this.indeterminate
        ? 'indeterminate'
        : this.checked
          ? 'checked'
          : 'unchecked';
      const next =
        order[(order.indexOf(current) + 1 + order.length) % order.length] ??
        'checked';
      checked = next === 'checked';
      indeterminate = next === 'indeterminate';
    } else if (this.indeterminate) checked = true;
    this.setState(checked, indeterminate, cause);
  }
  private onLabelClick(event: MouseEvent): void {
    const target = event.target;
    if (
      target instanceof Element &&
      target.closest('a,button,input,[role="button"]')
    )
      return;
    this.activate('pointer');
  }
  private persistState(): void {
    if (!this.storageKey || typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(
        `war-checkbox:${this.storageKey}`,
        JSON.stringify({
          checked: this.checked,
          indeterminate: this.indeterminate,
        }),
      );
    } catch {
      /* Storage may be blocked or full. */
    }
  }
  private restorePersisted(): void {
    if (!this.storageKey || typeof localStorage === 'undefined') return;
    try {
      const raw = localStorage.getItem(`war-checkbox:${this.storageKey}`);
      if (!raw) return;
      const state: unknown = JSON.parse(raw);
      if (typeof state === 'object' && state !== null && 'checked' in state) {
        this.currentChecked = booleanValue(state.checked);
        this.currentIndeterminate =
          'indeterminate' in state && booleanValue(state.indeterminate);
      }
    } catch {
      /* Invalid or inaccessible saved state falls back to defaultChecked. */
    }
  }
  protected override render() {
    const state = this.indeterminate ? 'mixed' : String(this.checked);
    const indicatorContent = this.loading
      ? html`<slot name="loading-icon"><span part="spinner"></span></slot>`
      : this.indeterminate
        ? html`<slot name="indeterminate-icon"
            >${this.indeterminateIcon || '−'}</slot
          >`
        : this.checked
          ? html`<slot name="checked-icon">${this.checkedIcon || '✓'}</slot>`
          : nothing;
    const describedBy =
      [
        this.ariaDescribedBy,
        this.description ? this.descriptionId : '',
        this.helperText ? this.helperId : '',
        this.error ? this.errorId : '',
      ]
        .filter(Boolean)
        .join(' ') || undefined;
    return html`<div part="row">
      <button
        part="control"
        type="button"
        role="checkbox"
        style=${`--war-checkbox-motion: ${this.animated ? Math.max(0, Math.min(2000, Number(this.animationDuration) || 0)) : 0}ms`}
        aria-checked=${state}
        aria-labelledby=${this.ariaLabel ? nothing : this.labelId}
        aria-label=${this.ariaLabel || nothing}
        aria-describedby=${describedBy ?? nothing}
        aria-required=${String(this.required)}
        aria-invalid=${String(this.invalid || Boolean(this.error))}
        aria-readonly=${String(this.readOnly)}
        aria-busy=${this.loading ? 'true' : nothing}
        ?disabled=${this.isDisabled() || this.loading}
        @click=${(event: MouseEvent) => this.activate(event.detail ? 'pointer' : 'keyboard')}
        @keydown=${(event: KeyboardEvent) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            this.activate('keyboard');
          }
        }}
      >
        <span part="indicator" aria-hidden="true">${indicatorContent}</span>
      </button>
      <div part="content">
        <span
          id=${this.labelId}
          part="label"
          class=${this.hideLabel ? 'visually-hidden' : ''}
          @click=${(event: MouseEvent) => this.onLabelClick(event)}
        >
          <slot name="label"
            >${this.label || this.localize.message('checkboxLabel')}</slot
          >
          ${this.required ? html`<span part="required" aria-hidden="true">*</span>` : ''}
        </span>
        ${this.description ? html`<span id=${this.descriptionId} part="description">${this.description}</span>` : ''}
        ${this.helperText ? html`<span id=${this.helperId} part="helper">${this.helperText}</span>` : ''}
        ${this.error ? html`<span id=${this.errorId} part="error">${this.error}</span>` : ''}
      </div>
    </div>`;
  }
}

defineWarElement('checkbox', WarCheckbox);
