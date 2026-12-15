import { css, html, nothing } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { en as checkboxEnglish } from '@warlockcode/warui-core/i18n/messages/checkbox';
import { registerMessages } from '../../base/messages.js';

registerMessages('checkbox', 'en', checkboxEnglish);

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
export interface WarCheckboxContextMenuDetail {
  clientX: number;
  clientY: number;
}
export interface WarCheckboxGroupChangeDetail {
  name: string;
  checkedValues: string[];
  selectedCount: number;
  selectionSummary: 'none' | 'partial' | 'all';
}
export interface WarCheckboxMetricsDetail {
  operation: 'selectGroup';
  count: number;
  checked: boolean;
  durationMs: number;
}
export type WarCheckboxSelectionSummary = 'none' | 'partial' | 'all';
export type WarCheckboxValidateOn = 'change' | 'blur' | 'submit';
export type WarCheckboxValidator = (value: string, checked: boolean) => string | null | undefined;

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

export const monotonicNow = (
  performanceApi: Pick<Performance, 'now'> | undefined = globalThis.performance,
): number =>
  typeof performanceApi?.now === 'function'
    ? performanceApi.now()
    : Date.now();

/**
 * Accessible binary checkbox with an optional mixed state and native form participation.
 * @tag war-checkbox
 * @fires {CustomEvent<WarCheckboxChangeDetail>} war-input - Cancelable user input request.
 * @fires {CustomEvent<WarCheckboxChangeDetail>} war-change - State transition after it is applied, or controlled request.
 * @fires {CustomEvent<WarCheckboxMetricsDetail>} war-checkbox-metrics - Optional timing for group updates.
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
    errorMessage: { type: String, attribute: 'error-message' },
    serverError: { type: String, attribute: 'server-error' },
    validMessage: { type: String, attribute: 'valid-message' },
    showValid: { type: Boolean, attribute: 'show-valid', reflect: true },
    validateOn: { type: String, attribute: 'validate-on', reflect: true },
    validator: { attribute: false },
    validationSummary: { attribute: false },
    size: { type: String, reflect: true },
    shape: { type: String, reflect: true },
    color: { type: String, reflect: true },
    density: { type: String, reflect: true },
    checkedIcon: { type: String, attribute: 'checked-icon' },
    indeterminateIcon: { type: String, attribute: 'indeterminate-icon' },
    variant: { type: String, reflect: true },
    theme: { type: String, reflect: true },
    testMode: { type: Boolean, attribute: 'test-mode', reflect: true },
    performanceMetrics: { type: Boolean, attribute: 'performance-metrics', reflect: true },
    focusRing: { type: Boolean, attribute: 'focus-ring', reflect: true },
    announceChanges: { type: Boolean, attribute: 'announce-changes', reflect: true },
    animated: { type: Boolean, reflect: true },
    animationDuration: {
      type: Number,
      attribute: 'animation-duration',
      reflect: true,
    },
    invalid: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    hitTarget: { type: Number, attribute: 'hit-target', reflect: true },
    debounceActivation: {
      type: Boolean,
      attribute: 'debounce-activation',
      reflect: true,
    },
    activationThreshold: {
      type: Number,
      attribute: 'activation-threshold',
      reflect: true,
    },
    autoFocus: { type: Boolean, attribute: 'autofocus', reflect: true },
    preventContextMenu: {
      type: Boolean,
      attribute: 'prevent-context-menu',
      reflect: true,
    },
    exclusive: { type: Boolean, reflect: true },
    parentId: { type: String, attribute: 'parent-id' },
    childIds: { type: String, attribute: 'child-ids' },
    minSelected: { type: Number, attribute: 'min-selected' },
    maxSelected: { type: Number, attribute: 'max-selected' },
    groupDisabled: {
      type: Boolean,
      attribute: 'group-disabled',
      reflect: true,
    },
    groupDisabledOverride: {
      type: String,
      attribute: 'group-disabled-override',
      reflect: true,
    },
    groupVisible: {
      type: Boolean,
      attribute: 'group-visible',
      reflect: true,
    },
    mirrorId: { type: String, attribute: 'mirror-id' },
    optimistic: { type: Boolean, reflect: true },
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
      color-scheme: light dark;
      --war-checkbox-accent-primary: var(--war-color-primary, currentColor);
      --war-checkbox-accent-success: var(--war-color-success, currentColor);
      --war-checkbox-accent-warning: var(--war-color-warning, currentColor);
      --war-checkbox-accent-danger: var(--war-color-danger, currentColor);
      --war-checkbox-accent-neutral: var(--war-color-text, currentColor);
      --war-checkbox-motion: 120ms;
      --war-checkbox-hit-target: 40px;
    }
    :host([theme='light']) { color-scheme: light; }
    :host([theme='dark']) { color-scheme: dark; }
    :host([theme='high-contrast']) {
      color-scheme: light dark;
      --war-checkbox-focus-width: 3px;
      --war-checkbox-border-width: 2px;
    }
    :host([theme='high-contrast']) [part='indicator'] {
      border-width: 2px;
    }
    @media (prefers-color-scheme: dark) {
      :host([theme='auto']) { color-scheme: dark; }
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
    bdi[part='label-text'] {
      unicode-bidi: isolate;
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
      min-inline-size: var(--war-checkbox-hit-target, 40px);
      min-block-size: var(--war-checkbox-hit-target, 40px);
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
    [part='control']:active:not(:disabled) [part='indicator'] {
      transform: scale(0.94);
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
      --war-checkbox-accent: var(--war-checkbox-brand-primary, var(--war-checkbox-accent-primary));
      --war-checkbox-on-accent: var(--war-color-on-primary, Canvas);
    }
    :host([color='success']) {
      --war-checkbox-accent: var(--war-checkbox-brand-success, var(--war-checkbox-accent-success));
      --war-checkbox-on-accent: var(--war-color-on-success, Canvas);
    }
    :host([color='warning']) {
      --war-checkbox-accent: var(--war-checkbox-brand-warning, var(--war-checkbox-accent-warning));
      --war-checkbox-on-accent: var(--war-color-on-warning, Canvas);
    }
    :host([color='danger']) {
      --war-checkbox-accent: var(--war-checkbox-brand-danger, var(--war-checkbox-accent-danger));
      --war-checkbox-on-accent: var(--war-color-on-danger, Canvas);
    }
    :host([color='neutral']) {
      --war-checkbox-accent: var(--war-checkbox-brand-neutral, var(--war-checkbox-accent-neutral));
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
    @media (hover: none) {
      [part='control']:active:not(:disabled) [part='indicator'] {
        filter: brightness(0.84);
      }
    }
    @media print {
      :host { --war-checkbox-motion: 0ms; }
      [part='control'],
      [part='indicator'] {
        transition-duration: 0ms !important;
        animation: none !important;
      }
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
  declare errorMessage: string;
  declare serverError: string;
  declare validMessage: string;
  declare showValid: boolean;
  declare validateOn: WarCheckboxValidateOn;
  declare validator: WarCheckboxValidator | undefined;
  declare validationSummary: HTMLElement | undefined;
  declare dirty: boolean;
  declare touched: boolean;
  declare size: 'sm' | 'md' | 'lg';
  declare shape: 'square' | 'rounded' | 'circle';
  declare color: 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
  declare density: 'compact' | 'comfortable' | 'spacious';
  declare checkedIcon: string;
  declare indeterminateIcon: string;
  declare variant: 'outlined' | 'filled';
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';
  declare testMode: boolean;
  declare performanceMetrics: boolean;
  declare focusRing: boolean;
  declare announceChanges: boolean;
  declare animated: boolean;
  declare animationDuration: number;
  declare invalid: boolean;
  declare loading: boolean;
  declare hitTarget: number;
  declare debounceActivation: boolean;
  declare activationThreshold: number;
  declare autoFocus: boolean;
  declare preventContextMenu: boolean;
  declare exclusive: boolean;
  declare parentId: string;
  declare childIds: string;
  declare minSelected: number;
  declare maxSelected: number;
  declare groupDisabled: boolean;
  declare groupDisabledOverride: 'inherit' | 'enabled' | 'disabled';
  declare groupVisible: boolean;
  declare mirrorId: string;
  declare optimistic: boolean;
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
  private static syncingRelationships = false;
  private readonly instanceId = ++WarCheckbox.instanceCount;
  private get idBase(): string {
    return this.testMode && this.id ? `war-checkbox-${this.id}` : `war-checkbox-${this.instanceId}`;
  }
  private get labelId(): string { return `${this.idBase}-label`; }
  private get descriptionId(): string { return `${this.idBase}-description`; }
  private get helperId(): string { return `${this.idBase}-helper`; }
  private get errorId(): string { return `${this.idBase}-error`; }
  private lastUserActivation = Number.NEGATIVE_INFINITY;
  private pointerOrigin: { x: number; y: number } | null = null;
  private pointerMoved = false;
  private announcement = '';
  private groupAnnouncement = '';
  private autoFocusAttempted = false;
  private groupConstraintError = false;
  private pendingGroupSnapshot: Array<{
    member: WarCheckbox;
    checked: boolean;
    indeterminate: boolean;
  }> | null = null;
  private customValidityMessage = '';
  private validationError = '';
  private validationAttempted = false;
  private readonly onFormSubmit = (event: Event): void => {
    if (this.validateOn !== 'submit') return;
    if (!this.checkValidity()) event.preventDefault();
  };
  private readonly onFormReset = (): void => this.reset();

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
    this.errorMessage = '';
    this.serverError = '';
    this.validMessage = '';
    this.showValid = false;
    this.validateOn = 'change';
    this.validator = undefined;
    this.validationSummary = undefined;
    this.dirty = false;
    this.touched = false;
    this.size = 'md';
    this.shape = 'rounded';
    this.color = 'primary';
    this.density = 'comfortable';
    this.checkedIcon = '';
    this.indeterminateIcon = '';
    this.variant = 'filled';
    this.theme = 'auto';
    this.testMode = false;
    this.performanceMetrics = false;
    this.focusRing = true;
    this.announceChanges = false;
    this.animated = true;
    this.animationDuration = 120;
    this.invalid = false;
    this.loading = false;
    this.hitTarget = 40;
    this.debounceActivation = false;
    this.activationThreshold = 250;
    this.autoFocus = false;
    this.preventContextMenu = false;
    this.exclusive = false;
    this.parentId = '';
    this.childIds = '';
    this.minSelected = 0;
    this.maxSelected = 0;
    this.groupDisabled = false;
    this.groupDisabledOverride = 'inherit';
    this.groupVisible = true;
    this.mirrorId = '';
    this.optimistic = false;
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
    this.internals?.form?.addEventListener('submit', this.onFormSubmit);
    this.internals?.form?.addEventListener('reset', this.onFormReset);
    if (!this.initialized) {
      this.initialized = true;
      if (!this.explicitChecked) this.currentChecked = this.defaultChecked;
      if (this.persist) this.restorePersisted();
    }
  }

  override disconnectedCallback(): void {
    this.internals?.form?.removeEventListener('submit', this.onFormSubmit);
    this.internals?.form?.removeEventListener('reset', this.onFormReset);
    super.disconnectedCallback();
  }

  protected override updated(): void {
    this.internals?.setFormValue?.(this.currentFormValue());
    this.syncValidity();
    this.syncValidationSummary();
    if (this.persist) this.persistState();
    if (this.autoFocus && !this.autoFocusAttempted) {
      this.autoFocusAttempted = true;
      if (
        !this.isDisabled() &&
        this.ownerDocument.activeElement === this.ownerDocument.body
      )
        this.focus();
    }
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
    this.error = '';
    this.errorMessage = '';
    this.serverError = '';
    this.customValidityMessage = '';
    this.invalid = false;
    this.validationAttempted = false;
    this.validationError = '';
    this.groupConstraintError = false;
    this.dirty = false;
    this.touched = false;
    this.setState(this.defaultChecked, false, 'reset');
  }

  get validity(): ValidityState | { valid: boolean; valueMissing: boolean; customError: boolean } {
    return this.internals?.validity ?? this.computeValidity();
  }

  get validationMessage(): string {
    return this.internals?.validationMessage || this.currentErrorMessage();
  }

  checkValidity(): boolean {
    this.validationAttempted = true;
    this.runValidation();
    this.requestUpdate();
    return this.computeValidity().valid;
  }

  reportValidity(): boolean {
    const valid = this.checkValidity();
    if (!valid) this.internals?.reportValidity?.();
    return valid;
  }

  setCustomValidity(message: string): void {
    this.customValidityMessage = message;
    this.runValidation();
  }

  setFormFieldState(state: { dirty?: boolean; touched?: boolean }): void {
    if (state.dirty !== undefined) this.dirty = state.dirty;
    if (state.touched !== undefined) this.touched = state.touched;
    this.requestUpdate();
    this.emit('form-state-change', { dirty: this.dirty, touched: this.touched });
  }

  private currentErrorMessage(): string {
    if (this.serverError) return this.serverError;
    if (this.errorMessage || this.error) return this.errorMessage || this.error;
    if (this.validationError) return this.validationError;
    if (this.customValidityMessage) return this.customValidityMessage;
    return this.required && !this.checked
      ? this.localize.message('checkboxRequired')
      : '';
  }

  private computeValidity(): { valid: boolean; valueMissing: boolean; customError: boolean } {
    const valueMissing = this.required && !this.checked;
    const customError = Boolean(
      this.serverError || this.errorMessage || this.error || this.validationError ||
      this.customValidityMessage,
    );
    return { valid: !valueMissing && !customError, valueMissing, customError };
  }

  private syncValidity(): void {
    const validity = this.computeValidity();
    this.internals?.setValidity?.(
      validity.valueMissing ? { valueMissing: true } : validity.customError ? { customError: true } : {},
      this.currentErrorMessage(),
      this.renderRoot.querySelector('[part="control"]') ?? undefined,
    );
  }

  private runValidation(): void {
    try {
      this.validationError = this.validator?.(this.value, this.checked) || '';
    } catch {
      this.validationError = 'Validation could not be completed.';
    }
    this.invalid = !this.computeValidity().valid;
  }

  private displayedErrorMessage(): string {
    if (this.error || this.errorMessage || this.serverError) return this.currentErrorMessage();
    const shouldShow = this.validationAttempted ||
      (this.validateOn === 'change' && this.dirty) ||
      (this.validateOn === 'blur' && this.touched);
    return shouldShow ? this.currentErrorMessage() : '';
  }

  private syncValidationSummary(): void {
    const summary = this.validationSummary;
    if (!summary) return;
    const message = this.displayedErrorMessage();
    if (!this.invalid && !message) {
      if (summary.dataset.warCheckboxSummary === this.labelId) {
        summary.textContent = '';
        delete summary.dataset.warCheckboxSummary;
        summary.removeAttribute('aria-live');
      }
      return;
    }
    summary.dataset.warCheckboxSummary = this.labelId;
    summary.setAttribute('aria-live', 'polite');
    summary.tabIndex = 0;
    summary.textContent = `${this.label || this.localize.message('checkboxLabel')}: ${message}`;
    summary.onclick = () => this.focus();
  }

  private onBlur(): void {
    this.touched = true;
    if (this.validateOn === 'blur') this.runValidation();
  }

  private onControlKeyDown(event: KeyboardEvent): void {
    if (event.isComposing || event.key === 'Process') return;
    if (event.key === 'Enter') {
      event.preventDefault();
      this.activateWithCause('keyboard');
      return;
    }
    const members = this.getGroupMembers().filter((member) => !member.isDisabled());
    if (members.length < 2) return;
    const direction = this.effectiveDirection();
    const nextKey = direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const previousKey = direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    if (![nextKey, previousKey, 'ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const current = members.indexOf(this);
    const forward = event.key === nextKey || event.key === 'ArrowDown';
    members[(current + (forward ? 1 : -1) + members.length) % members.length]?.focus();
  }

  private effectiveDirection(): 'ltr' | 'rtl' {
    const explicit = this.getAttribute('dir');
    if (explicit === 'rtl') return 'rtl';
    if (explicit === 'ltr') return 'ltr';
    const computed = getComputedStyle(this).direction;
    return computed === 'rtl' ? 'rtl' : this.localize.direction;
  }
  focus(options?: FocusOptions): void {
    this.renderRoot
      .querySelector<HTMLButtonElement>('[part="control"]')
      ?.focus(options);
  }

  activate(): void {
    this.activateWithCause('programmatic');
  }

  get selectedCount(): number {
    return this.getGroupMembers().filter((member) => member.checked).length;
  }

  getFormattedSelectionCount(count = this.selectedCount): string {
    return new Intl.NumberFormat(this.localize.locale).format(count);
  }

  getDesignTokens(): Record<string, string> {
    const styles = getComputedStyle(this);
    const names = [
      '--war-checkbox-accent',
      '--war-checkbox-on-accent',
      '--war-checkbox-gap',
      '--war-checkbox-motion',
      '--war-checkbox-hit-target',
      '--war-checkbox-brand-primary',
      '--war-checkbox-brand-success',
      '--war-checkbox-brand-warning',
      '--war-checkbox-brand-danger',
      '--war-checkbox-brand-neutral',
    ];
    return Object.fromEntries(
      names.map((name) => [name, styles.getPropertyValue(name).trim()]),
    );
  }

  get selectionSummary(): WarCheckboxSelectionSummary {
    const members = this.getGroupMembers();
    if (!members.length) return 'none';
    const selected = members.filter((member) => member.checked).length;
    const mixed = members.some((member) => member.indeterminate);
    if (!selected && !mixed) return 'none';
    if (selected === members.length && !mixed) return 'all';
    return 'partial';
  }

  getGroupCount(): number {
    return this.getGroupMembers().length;
  }

  getGroupSelectedValues(): string[] {
    return this.getGroupMembers()
      .filter((member) => member.checked)
      .map((member) => member.value);
  }

  selectGroup(checked: boolean, visibleOnly = false): void {
    const startedAt = this.performanceMetrics ? monotonicNow() : 0;
    const members = this.getGroupMembers().filter(
      (member) => !visibleOnly || (member.groupVisible && !member.hidden),
    );
    if (this.optimistic && !this.pendingGroupSnapshot)
      this.pendingGroupSnapshot = members.map((member) => ({
        member,
        checked: member.checked,
        indeterminate: member.indeterminate,
      }));
    for (const member of members)
      member.setState(checked, false, 'programmatic');
    if (this.performanceMetrics)
      this.emit<WarCheckboxMetricsDetail>('checkbox-metrics', {
        operation: 'selectGroup',
        count: members.length,
        checked,
        durationMs: Math.max(0, monotonicNow() - startedAt),
      });
  }

  clearGroup(): void {
    this.selectGroup(false);
  }

  resetGroup(): void {
    for (const member of this.getGroupMembers()) member.reset();
  }

  confirmSelection(): void {
    this.pendingGroupSnapshot = null;
  }

  rollback(): void {
    const snapshot = this.pendingGroupSnapshot;
    if (!snapshot) return;
    this.pendingGroupSnapshot = null;
    WarCheckbox.syncingRelationships = true;
    try {
      for (const entry of snapshot)
        entry.member.applyRelatedState(entry.checked, entry.indeterminate);
    } finally {
      WarCheckbox.syncingRelationships = false;
    }
  }

  private getGroupMembers(): WarCheckbox[] {
    if (!this.name) return [this];
    const root = this.getRootNode() as ParentNode;
    if (!root.querySelectorAll) return [this];
    return Array.from(root.querySelectorAll('war-checkbox')).filter(
      (element): element is WarCheckbox =>
        element instanceof WarCheckbox &&
        element.name === this.name &&
        element.internals?.form === this.internals?.form,
    );
  }

  private getAllCheckboxes(): WarCheckbox[] {
    const root = this.getRootNode() as ParentNode;
    return root.querySelectorAll
      ? Array.from(root.querySelectorAll('war-checkbox')).filter(
          (element): element is WarCheckbox => element instanceof WarCheckbox,
        )
      : [this];
  }

  private findCheckbox(id: string): WarCheckbox | undefined {
    return id
      ? this.getAllCheckboxes().find((member) => member.id === id)
      : undefined;
  }

  private groupLimit(key: 'minSelected' | 'maxSelected'): number {
    return this.getGroupMembers().find((member) => member[key] > 0)?.[key] ?? 0;
  }

  private exceedsGroupMaximum(): boolean {
    const maximum = this.groupLimit('maxSelected');
    return maximum > 0 && this.selectedCount >= maximum;
  }

  private validateGroupMinimum(): void {
    const minimum = this.groupLimit('minSelected');
    if (!minimum) return;
    if (this.selectedCount < minimum) {
      const message = this.localize.message('checkboxGroupMin', { count: minimum });
      this.error = message;
      this.invalid = true;
      this.groupConstraintError = true;
      this.emit('checkbox-error', {
        code: 'min-selection',
        limit: minimum,
        selectedCount: this.selectedCount,
        message,
      });
    } else if (this.groupConstraintError) {
      this.error = '';
      this.invalid = false;
      this.groupConstraintError = false;
    }
  }

  private emitGroupChange(): void {
    const members = this.getGroupMembers();
    const selectedCount = members.filter((member) => member.checked).length;
    this.groupAnnouncement = this.localize.message('checkboxGroupSelected', {
      count: selectedCount,
    });
    this.emit('checkbox-group-change', {
      name: this.name,
      checkedValues: members
        .filter((member) => member.checked)
        .map((member) => member.value),
      selectedCount,
      selectionSummary: this.selectionSummary,
    } satisfies WarCheckboxGroupChangeDetail);
  }

  private captureGroupSnapshot(): void {
    this.pendingGroupSnapshot = this.getGroupMembers().map((member) => ({
      member,
      checked: member.checked,
      indeterminate: member.indeterminate,
    }));
  }

  private applyRelatedState(checked: boolean, indeterminate: boolean): void {
    if (this.checked === checked && this.indeterminate === indeterminate)
      return;
    const detail = this.detail(checked, indeterminate, 'programmatic');
    this.checked = checked;
    this.indeterminate = indeterminate;
    this.emit('change', detail);
    if (this.announceChanges) {
      this.announcement = indeterminate
        ? this.localize.message('checkboxIndeterminate')
        : checked
          ? this.localize.message('checkboxChecked')
          : this.localize.message('checkboxUnchecked');
    }
    if (this.name || this.parentId || this.childIds) this.emitGroupChange();
  }

  private synchronizeRelationships(): void {
    if (WarCheckbox.syncingRelationships) return;
    WarCheckbox.syncingRelationships = true;
    try {
      if (
        this.checked &&
        this.getGroupMembers().some((member) => member.exclusive)
      ) {
        for (const member of this.getGroupMembers())
          if (member !== this) member.setState(false, false, 'programmatic');
      }
      const seen = new Set<WarCheckbox>([this]);
      const updateDescendants = (parent: WarCheckbox): void => {
        for (const id of parent.childIds.split(/[ ,]+/).filter(Boolean)) {
          const child = parent.findCheckbox(id);
          if (!child || seen.has(child)) continue;
          seen.add(child);
          child.setState(parent.checked, false, 'programmatic');
          updateDescendants(child);
        }
      };
      if (this.childIds) updateDescendants(this);

      for (const member of this.getAllCheckboxes())
        if (
          member !== this &&
          ((this.id && member.mirrorId === this.id) ||
            (this.mirrorId && member.id === this.mirrorId))
        )
          member.applyRelatedState(this.checked, this.indeterminate);

      let parent = this.findCheckbox(this.parentId);
      const ancestors = new Set<WarCheckbox>();
      while (parent && !ancestors.has(parent)) {
        ancestors.add(parent);
        const children = parent.childIds
          .split(/[ ,]+/)
          .filter(Boolean)
          .map((id) => parent!.findCheckbox(id))
          .filter((member): member is WarCheckbox => Boolean(member));
        if (!children.length) break;
        const selected = children.filter(
          (member) => member.checked || member.indeterminate,
        ).length;
        const all =
          selected === children.length &&
          children.every((member) => member.checked && !member.indeterminate);
        parent.applyRelatedState(all, selected > 0 && !all);
        parent = parent.findCheckbox(parent.parentId);
      }
    } finally {
      WarCheckbox.syncingRelationships = false;
    }
  }

  private isDisabled(): boolean {
    const groupIsDisabled = this.getGroupMembers().some(
      (member) => member.groupDisabled,
    );
    return (
      this.disabled ||
      this.formDisabled ||
      this.loading ||
      this.groupDisabledOverride === 'disabled' ||
      (groupIsDisabled && this.groupDisabledOverride !== 'enabled')
    );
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
    requestInput = false,
  ): void {
    if (this.isDisabled() || (cause !== 'programmatic' && this.readOnly))
      return;
    if (checked === this.checked && indeterminate === this.indeterminate)
      return;
    if (checked && !this.checked && this.exceedsGroupMaximum()) {
      const maximum = this.groupLimit('maxSelected');
      const message = this.localize.message('checkboxGroupMax', { count: maximum });
      this.error = message;
      this.invalid = true;
      this.groupConstraintError = true;
      this.emit('checkbox-error', {
        code: 'max-selection',
        limit: maximum,
        message,
      });
      return;
    }
    if (requestInput && this.optimistic && !this.pendingGroupSnapshot)
      this.captureGroupSnapshot();
    const detail = this.detail(checked, indeterminate, cause);
    const user = cause === 'pointer' || cause === 'keyboard';
    const shouldEmitInput = user || requestInput;
    if (shouldEmitInput && !this.emit('input', detail, { cancelable: true }))
      return;
    if (!this.controlled || !shouldEmitInput) {
      this.checked = checked;
      this.indeterminate = indeterminate;
    }
    this.emit('change', detail);
    if (this.announceChanges) {
      this.announcement = indeterminate
        ? this.localize.message('checkboxIndeterminate')
        : checked
          ? this.localize.message('checkboxChecked')
          : this.localize.message('checkboxUnchecked');
    }
    if (user) {
      this.dirty = true;
      this.serverError = '';
      if (this.validateOn === 'change') {
        this.validationAttempted = true;
        this.runValidation();
      }
    }
    if (!WarCheckbox.syncingRelationships) this.synchronizeRelationships();
    this.validateGroupMinimum();
    if (this.name || this.parentId || this.childIds) this.emitGroupChange();
  }
  private activateWithCause(
    cause: 'pointer' | 'keyboard' | 'programmatic',
  ): void {
    if (cause === 'pointer' || cause === 'keyboard') {
      const now = Date.now();
      const threshold = Math.max(
        0,
        Math.min(5000, Number(this.activationThreshold) || 0),
      );
      if (this.debounceActivation && now - this.lastUserActivation < threshold)
        return;
      this.lastUserActivation = now;
    }
    if (cause === 'pointer') this.focus();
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
    this.setState(checked, indeterminate, cause, cause === 'programmatic');
  }
  private onControlClick(event: MouseEvent): void {
    if (this.pointerMoved) {
      this.pointerMoved = false;
      this.pointerOrigin = null;
      return;
    }
    this.activateWithCause(event.detail ? 'pointer' : 'keyboard');
  }
  private onPointerDown(event: PointerEvent): void {
    const target = event.target;
    if (
      target instanceof Element &&
      target.closest('a,button,input,[role="button"]') &&
      !target.closest('[part="control"]')
    ) {
      this.pointerOrigin = null;
      this.pointerMoved = false;
      return;
    }
    this.pointerOrigin = { x: event.clientX, y: event.clientY };
    this.pointerMoved = false;
  }
  private onPointerMove(event: PointerEvent): void {
    if (!this.pointerOrigin) return;
    if (
      Math.hypot(
        event.clientX - this.pointerOrigin.x,
        event.clientY - this.pointerOrigin.y,
      ) > 8
    )
      this.pointerMoved = true;
  }
  private onLabelClick(event: MouseEvent): void {
    if (this.pointerMoved) {
      this.pointerMoved = false;
      this.pointerOrigin = null;
      return;
    }
    const target = event.target;
    if (
      target instanceof Element &&
      target.closest('a,button,input,[role="button"]')
    )
      return;
    this.activateWithCause('pointer');
  }
  private onContextMenu(event: MouseEvent): void {
    const allowed = this.emit(
      'context-menu',
      {
        clientX: event.clientX,
        clientY: event.clientY,
      } satisfies WarCheckboxContextMenuDetail,
      { cancelable: true },
    );
    if (this.preventContextMenu || !allowed) event.preventDefault();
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
    const errorText = this.displayedErrorMessage();
    const describedBy =
      [
        this.ariaDescribedBy,
        this.description ? this.descriptionId : '',
        this.helperText ? this.helperId : '',
        errorText ? this.errorId : '',
      ]
        .filter(Boolean)
        .join(' ') || undefined;
    const requestedTargetSize = Number(this.hitTarget);
    const targetSize = Number.isFinite(requestedTargetSize)
      ? Math.max(24, Math.min(128, requestedTargetSize))
      : 40;
    return html`<div
      part="row"
      @pointerdown=${(event: PointerEvent) => this.onPointerDown(event)}
      @pointermove=${(event: PointerEvent) => this.onPointerMove(event)}
      @contextmenu=${(event: MouseEvent) => this.onContextMenu(event)}
    >
      <button
        part="control"
        type="button"
        role="checkbox"
        style=${`--war-checkbox-motion: ${this.animated && !this.testMode ? Math.max(0, Math.min(2000, Number(this.animationDuration) || 0)) : 0}ms; --war-checkbox-hit-target: ${targetSize}px`}
        aria-checked=${state}
        aria-labelledby=${this.ariaLabel ? nothing : this.labelId}
        aria-label=${this.ariaLabel || nothing}
        aria-describedby=${describedBy ?? nothing}
        aria-required=${String(this.required)}
        aria-invalid=${String(this.invalid || Boolean(this.error || this.errorMessage || this.serverError))}
        aria-readonly=${String(this.readOnly)}
        aria-busy=${this.loading ? 'true' : nothing}
        aria-disabled=${String(this.isDisabled())}
        lang=${this.localize.locale}
        dir=${this.effectiveDirection()}
        data-war-checkbox-state=${state}
        data-war-checkbox-disabled=${String(this.isDisabled())}
        data-war-checkbox-invalid=${String(this.invalid || Boolean(this.error || this.errorMessage || this.serverError))}
        ?disabled=${this.isDisabled() || this.loading}
        @click=${(event: MouseEvent) => this.onControlClick(event)}
        @keydown=${(event: KeyboardEvent) => this.onControlKeyDown(event)}
        @blur=${() => this.onBlur()}
      >
        <span part="indicator" aria-hidden="true">${indicatorContent}</span>
      </button>
      <div part="content">
        ${this.name
          ? html`<span part="group-announcement" class="visually-hidden" aria-live="polite" aria-atomic="true">${this.groupAnnouncement}</span>`
          : nothing}
        ${this.announceChanges
          ? html`<span part="announcement" class="visually-hidden" aria-live="polite" aria-atomic="true">${this.announcement}</span>`
          : nothing}
        <span
          id=${this.labelId}
          part="label"
          class=${this.hideLabel ? 'visually-hidden' : ''}
          @click=${(event: MouseEvent) => this.onLabelClick(event)}
        >
          <bdi part="label-text" dir="auto"><slot name="label"
            >${this.label || this.localize.message('checkboxLabel')}</slot
          ></bdi>
          ${this.required ? html`<span part="required" aria-hidden="true">*</span>` : ''}
        </span>
        ${this.description ? html`<span id=${this.descriptionId} part="description">${this.description}</span>` : ''}
        ${this.helperText ? html`<span id=${this.helperId} part="helper">${this.helperText}</span>` : ''}
        ${errorText ? html`<span id=${this.errorId} part="error">${errorText}</span>` : ''}
        ${this.showValid && this.validationAttempted && this.computeValidity().valid && this.validMessage
          ? html`<span part="valid">${this.validMessage}</span>`
          : nothing}
      </div>
    </div>`;
  }
}

defineWarElement('checkbox', WarCheckbox);
