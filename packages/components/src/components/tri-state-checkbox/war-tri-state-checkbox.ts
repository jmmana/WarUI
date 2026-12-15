import { css, html, nothing } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { en as triStateCheckboxEnglish } from '@warlockcode/warui-core/i18n/messages/tri-state-checkbox';
import { registerMessages } from '../../base/messages.js';

registerMessages('tri-state-checkbox', 'en', triStateCheckboxEnglish);

const defaultOrder = ['unchecked', 'indeterminate', 'checked'] as const;
const ariaChecked = {
  unchecked: 'false',
  indeterminate: 'mixed',
  checked: 'true',
} as const;
export type WarTriState = (typeof defaultOrder)[number];
type Source = 'pointer' | 'keyboard' | 'programmatic' | 'reset';
export interface WarTriStateChangeDetail {
  state: WarTriState;
  previousState: WarTriState;
  indeterminate: boolean;
  checked: boolean;
  value: string;
  source: Source;
}

function isState(value: unknown): value is WarTriState {
  return defaultOrder.some((state) => state === value);
}

/**
 * A keyboard-operable, form-associated checkbox with three distinct states.
 * @tag war-tri-state-checkbox
 * @fires {CustomEvent<{ state: string, previousState: string, indeterminate: boolean, checked: boolean, value: string, source: string }>} war-change - A state transition or a controlled request.
 * @fires {CustomEvent<{ state: string, previousState: string, indeterminate: boolean, checked: boolean, value: string, source: string }>} war-input - A pointer or keyboard request.
 */
export class WarTriStateCheckbox extends WarElement {
  static readonly formAssociated = true;
  static override properties = {
    state: { type: String, noAccessor: true, reflect: true },
    defaultState: { type: String, attribute: 'default-state' },
    cycleOrder: { type: Array, attribute: 'cycle-order' },
    indeterminate: { type: Boolean, noAccessor: true, reflect: true },
    skipIndeterminateOnClick: {
      type: Boolean,
      attribute: 'skip-indeterminate-on-click',
    },
    indeterminateTargetState: {
      type: String,
      attribute: 'indeterminate-target-state',
    },
    checkedValue: { type: String, attribute: 'checked-value' },
    indeterminateValue: { type: String, attribute: 'indeterminate-value' },
    uncheckedValue: { type: String, attribute: 'unchecked-value' },
    name: { type: String, reflect: true },
    label: { type: String },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly' },
    invalid: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    allowIndeterminateAsValid: {
      type: Boolean,
      attribute: 'allow-indeterminate-as-valid',
    },
    submitWhenIndeterminate: {
      type: Boolean,
      attribute: 'submit-when-indeterminate',
    },
    submitWhenUnchecked: { type: Boolean, attribute: 'submit-when-unchecked' },
    validator: { attribute: false },
    errorMessage: { type: String, attribute: 'error-message' },
    validationTiming: { type: String, attribute: 'validation-timing' },
    description: { type: String },
    showRequiredIndicator: {
      type: Boolean,
      attribute: 'show-required-indicator',
    },
    animated: { type: Boolean },
    transitionDuration: { type: Number, attribute: 'transition-duration' },
    showStateBadge: { type: Boolean, attribute: 'show-state-badge' },
    trackHistory: { type: Boolean, attribute: 'track-history' },
    announceChanges: { type: Boolean, attribute: 'announce-changes' },
    announcementFormatter: { attribute: false },
    uncheckedLabel: { type: String, attribute: 'unchecked-label' },
    indeterminateLabel: { type: String, attribute: 'indeterminate-label' },
    checkedLabel: { type: String, attribute: 'checked-label' },
    respectReducedMotion: {
      type: Boolean,
      attribute: 'respect-reduced-motion',
      reflect: true,
    },
    theme: { type: String, reflect: true },
    density: { type: String, reflect: true },
    checkedIcon: { type: String, attribute: 'checked-icon' },
    indeterminateIcon: { type: String, attribute: 'indeterminate-icon' },
    labelPosition: { type: String, attribute: 'label-position', reflect: true },
    labelAlign: { type: String, attribute: 'label-align', reflect: true },
    variant: { type: String, reflect: true },
    announcement: { state: true },
    errorShown: { state: true },
  };

  static override styles = css`
    :host {
      display: inline-block;
      --_size: var(--war-tris-size, 1em);
      --_gap: var(--war-tris-gap, 0.5em);
      --_error: var(--war-tris-error-color, var(--war-color-danger, LinkText));
    }
    :host([theme='light']) {
      color-scheme: light;
    }
    :host([theme='dark']) {
      color-scheme: dark;
    }
    :host([theme='high-contrast']) {
      --war-tris-border-color: CanvasText;
      --war-tris-checked-bg: Highlight;
      --war-tris-indicator-color: HighlightText;
      --war-tris-focus-ring-color: CanvasText;
    }
    :host([theme='high-contrast']) [part='indicator'] {
      border-width: 2px;
    }
    :host([density='compact']) {
      --_gap: var(--war-tris-gap, 0.25em);
    }
    :host([density='spacious']) {
      --_gap: var(--war-tris-gap, 0.85em);
    }
    :host([density='spacious']) button {
      padding: 0.35em;
    }
    :host([label-position='start']) button {
      flex-direction: row-reverse;
    }
    :host([label-align='top']) button {
      align-items: flex-start;
    }
    :host([variant='accent']) {
      --war-tris-checked-bg: var(--war-color-primary, Highlight);
      --war-tris-indicator-color: var(--war-color-on-primary, HighlightText);
    }
    :host([variant='subtle']) [part='indicator'] {
      border-color: color-mix(in srgb, currentColor 40%, transparent);
    }
    .base {
      display: contents;
    }
    .box {
      display: inline-flex;
    }
    [part='label'],
    [part='description'],
    [part='error'] {
      unicode-bidi: isolate;
      text-align: start;
    }
    [part='label'] {
      font-family: var(--war-tris-font-family, inherit);
      line-height: var(--war-tris-line-height, 1.5);
      overflow-wrap: anywhere;
    }
    [part='error'] {
      color: var(--_error);
    }
    [part='description'],
    [part='error'] {
      font-size: 0.875em;
    }
    :host([invalid]) [part='indicator'] {
      border-color: var(--_error);
    }
    :host([readonly]) [part='indicator'] {
      border-style: dashed;
    }
    @media print {
      [part='indicator'] {
        border-color: CanvasText;
        background: none;
        print-color-adjust: exact;
      }
    }
    button {
      display: inline-flex;
      align-items: center;
      gap: var(--_gap);
      min-block-size: 24px;
      min-inline-size: 24px;
      padding: 0.125em;
      background: transparent;
      border: 0;
      font: inherit;
      color: inherit;
    }
    .sr-only {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    button:focus-visible {
      outline: 2px solid var(--war-tris-focus-ring-color, Highlight);
      outline-offset: 2px;
    }
    button:not(:disabled):not([aria-readonly='true']) {
      cursor: pointer;
    }
    [part='indicator'] {
      display: inline-grid;
      place-items: center;
      border: 1px solid var(--war-tris-border-color, currentColor);
      color: var(--war-tris-indicator-color, inherit);
      border-radius: 0.2em;
      inline-size: var(--_size);
      block-size: var(--_size);
      border-radius: var(--war-tris-radius, 0.2em);
      background: var(--war-tris-unchecked-bg, transparent);
      font-weight: bold;
    }
    button:not(:disabled):not([aria-readonly='true']):hover [part='indicator'] {
      background: color-mix(in srgb, currentColor 10%, transparent);
    }
    button:not(:disabled):not([aria-readonly='true']):active [part='indicator'] {
      transform: scale(0.92);
    }
    [part='badge'] {
      margin-inline-start: 0.5em;
      padding: 0 0.4em;
      border: 1px solid currentColor;
      border-radius: 1em;
      font-size: 0.75em;
    }
    button[aria-checked='true'] [part='indicator'],
    button[aria-checked='mixed'] [part='indicator'] {
      background: var(--war-tris-checked-bg, transparent);
    }
    button[aria-checked='mixed'] [part='indicator'] {
      background: var(--war-tris-indeterminate-bg, var(--war-tris-checked-bg, transparent));
    }
    @media (prefers-reduced-motion: reduce) {
      :host([respect-reduced-motion]) [part='indicator'] {
        transition: none !important;
      }
    }
    @media (forced-colors: active) {
      [part='indicator'] {
        border-color: ButtonText;
        forced-color-adjust: none;
        background: ButtonFace;
        color: ButtonText;
      }
      button:disabled [part='indicator'] {
        border-color: GrayText;
        color: GrayText;
      }
      button:focus-visible {
        outline-color: Highlight;
      }
    }
    @media (pointer: coarse) {
      button {
        min-block-size: 44px;
        min-inline-size: 44px;
      }
    }
    button:disabled {
      color: GrayText;
    }
  `;

  declare defaultState: 'unchecked' | 'indeterminate' | 'checked';
  declare cycleOrder: readonly ('unchecked' | 'indeterminate' | 'checked')[];
  declare skipIndeterminateOnClick: boolean;
  declare indeterminateTargetState: 'checked' | 'unchecked';
  declare checkedValue: string;
  declare indeterminateValue: string;
  declare uncheckedValue: string;
  declare name: string;
  declare label: string;
  declare disabled: boolean;
  declare readOnly: boolean;
  declare invalid: boolean;
  declare required: boolean;
  declare allowIndeterminateAsValid: boolean;
  declare submitWhenIndeterminate: boolean;
  declare submitWhenUnchecked: boolean;
  declare validator:
    | ((
        state: 'unchecked' | 'indeterminate' | 'checked',
      ) => boolean | string | null | undefined)
    | undefined;
  declare errorMessage: string;
  declare validationTiming: 'onChange' | 'onBlur' | 'onSubmit';
  declare description: string;
  declare showRequiredIndicator: boolean;
  declare errorShown: boolean;
  declare announceChanges: boolean;
  declare announcementFormatter:
    | ((state: 'unchecked' | 'indeterminate' | 'checked', label: string) => string)
    | undefined;
  declare uncheckedLabel: string;
  declare indeterminateLabel: string;
  declare checkedLabel: string;
  declare respectReducedMotion: boolean;
  declare announcement: string;
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';
  declare density: 'compact' | 'comfortable' | 'spacious';
  declare checkedIcon: string;
  declare indeterminateIcon: string;
  declare labelPosition: 'end' | 'start';
  declare labelAlign: 'center' | 'top';
  declare variant: 'default' | 'accent' | 'subtle';
  declare animated: boolean;
  declare transitionDuration: number;
  declare showStateBadge: boolean;
  declare trackHistory: boolean;
  private history: {
    from: WarTriState;
    to: WarTriState;
    at: number;
    source: string;
  }[] = [];
  private recorded: WarTriState | undefined;

  private readonly localize = new LocalizeController(this);
  private readonly internals = this.attachInternals?.();
  /** When true every transition collapses to 0ms so tests never wait on timers. */
  static testMode = false;

  private controlled: WarTriState | undefined;
  private active: WarTriState = 'unchecked';
  private initialized = false;
  private formDisabled = false;
  private interacting = false;
  private changedByUser = false;
  private contactRecorded = false;

  constructor() {
    super();
    this.defaultState = 'unchecked';
    this.cycleOrder = defaultOrder;
    this.skipIndeterminateOnClick = false;
    this.indeterminateTargetState = 'checked';
    this.checkedValue = 'checked';
    this.indeterminateValue = 'indeterminate';
    this.uncheckedValue = 'unchecked';
    this.name = '';
    this.label = '';
    this.disabled = false;
    this.readOnly = false;
    this.invalid = false;
    this.required = false;
    this.allowIndeterminateAsValid = false;
    this.submitWhenIndeterminate = true;
    this.submitWhenUnchecked = true;
    this.validator = undefined;
    this.errorMessage = '';
    this.validationTiming = 'onChange';
    this.description = '';
    this.showRequiredIndicator = false;
    this.errorShown = false;
    this.announceChanges = true;
    this.announcementFormatter = undefined;
    this.uncheckedLabel = '';
    this.indeterminateLabel = '';
    this.checkedLabel = '';
    this.respectReducedMotion = true;
    this.announcement = '';
    this.theme = 'auto';
    this.density = 'comfortable';
    this.checkedIcon = '✓';
    this.indeterminateIcon = '−';
    this.labelPosition = 'end';
    this.labelAlign = 'center';
    this.variant = 'default';
    this.animated = true;
    this.transitionDuration = 150;
    this.showStateBadge = false;
    this.trackHistory = false;
    this.customMessage = '';
  }

  private customMessage: string;

  /** Validity flags computed from required, validator and custom errors. */
  get validity(): { valueMissing: boolean; customError: boolean; valid: boolean } {
    const state = this.getState();
    const valueMissing =
      this.required &&
      (state === 'unchecked' ||
        (state === 'indeterminate' && !this.allowIndeterminateAsValid));
    const customError =
      this.invalid || !!this.customMessage || !!this.validatorMessage();
    return { valueMissing, customError, valid: !valueMissing && !customError };
  }
  get validationMessage(): string {
    const v = this.validity;
    if (v.valid) return '';
    if (this.customMessage) return this.customMessage;
    const fromValidator = this.validatorMessage();
    if (fromValidator) return fromValidator;
    if (this.invalid && this.errorMessage) return this.errorMessage;
    return (
      this.errorMessage || this.localize.message('triStateRequired')
    );
  }
  private validatorMessage(): string {
    if (typeof this.validator !== 'function') return '';
    const result = this.validator(this.getState());
    if (result === true || result == null || result === '') return '';
    return typeof result === 'string' ? result : 'Invalid value';
  }
  /** Recorded transitions while `trackHistory` is on. */
  getStateHistory(): readonly {
    from: WarTriState;
    to: WarTriState;
    at: number;
    source: string;
  }[] {
    return [...this.history];
  }
  clearStateHistory(): void {
    this.history = [];
    this.requestUpdate();
  }
  override focus(options?: FocusOptions): void {
    this.shadowRoot?.querySelector<HTMLElement>('[part=control]')?.focus(options);
  }
  override blur(): void {
    this.shadowRoot?.querySelector<HTMLElement>('[part=control]')?.blur();
  }
  checkValidity(): boolean {
    const valid = this.validity.valid;
    if (!valid) this.emitInvalid('programmatic');
    return valid;
  }
  reportValidity(): boolean {
    const valid = this.validity.valid;
    if (!valid) {
      this.errorShown = true;
      this.emitInvalid('report');
      this.shadowRoot?.querySelector<HTMLElement>('[part=control]')?.focus();
    }
    return valid;
  }
  setCustomValidity(message: string): void {
    this.customMessage = message ?? '';
    this.requestUpdate();
  }
  private emitInvalid(source: string): void {
    this.emit('invalid', {
      state: this.getState(),
      validity: this.validity,
      validationMessage: this.validationMessage,
      source,
    });
  }
  getFormSnapshot(): Record<string, unknown> {
    return {
      name: this.name,
      state: this.getState(),
      value: this.value,
      dirty: this.dirty,
      touched: this.touched,
      required: this.required,
      valid: this.validity.valid,
      validationMessage: this.validationMessage,
    };
  }
  toJSON(): Record<string, unknown> {
    return this.getFormSnapshot();
  }
  formStateRestoreCallback(restored: string | File | FormData | null): void {
    const value = typeof restored === 'string' ? restored : '';
    const state = ([...defaultOrder] as string[]).find(
      (s) => this.valueFor(s as WarTriState) === value || s === value,
    );
    if (state) this.setState(state as WarTriState);
  }
  private formValue(): string | null {
    if (this.disabled || this.formDisabled) return null;
    const state = this.getState();
    if (state === 'indeterminate' && !this.submitWhenIndeterminate) return null;
    if (state === 'unchecked' && !this.submitWhenUnchecked) return null;
    return this.value;
  }
  private showError(): boolean {
    return this.invalid || this.errorShown;
  }

  /** Controlled value. Set undefined to keep the current state in uncontrolled mode. */
  get state(): 'unchecked' | 'indeterminate' | 'checked' | undefined {
    return this.controlled;
  }

  set state(next: 'unchecked' | 'indeterminate' | 'checked' | undefined) {
    const previous = this.getState();
    const previousControl = this.controlled;
    if (next != null && !isState(next)) return;
    this.active = previous;
    this.controlled = next ?? undefined;
    this.requestUpdate('state', previousControl);
    this.notifyProgrammatic(previous);
  }

  get indeterminate(): boolean {
    return this.isIndeterminate();
  }
  set indeterminate(next: boolean) {
    if (next) this.setState('indeterminate');
    else if (this.isIndeterminate()) this.setState('unchecked');
  }

  get checked(): boolean {
    return this.isChecked();
  }
  get value(): string {
    return this.valueFor(this.getState());
  }
  set value(next: string) {
    if (typeof next !== 'string' || next === this.value) return;
    const mapped = defaultOrder.find((state) => this.valueFor(state) === next);
    if (mapped) this.setState(mapped);
  }
  get dirty(): boolean {
    return this.changedByUser;
  }
  get touched(): boolean {
    return this.contactRecorded;
  }
  getState(): WarTriState {
    return (
      this.controlled ?? (this.initialized ? this.active : this.initialState())
    );
  }
  isChecked(): boolean {
    return this.getState() === 'checked';
  }
  isIndeterminate(): boolean {
    return this.getState() === 'indeterminate';
  }
  isUnchecked(): boolean {
    return this.getState() === 'unchecked';
  }

  setState(next: WarTriState): void {
    if (!isState(next)) return;
    if (this.controlled !== undefined) this.state = next;
    else this.commit(next, 'programmatic');
  }

  markAsTouched(): void {
    this.contactRecorded = true;
  }
  markAsPristine(): void {
    this.changedByUser = false;
  }
  toggle(): void {
    this.stepNext();
  }
  stepNext(): void {
    this.step(1, 'programmatic');
  }
  stepPrev(): void {
    this.step(-1, 'programmatic');
  }

  reset(targetState = this.initialState()): void {
    if (!isState(targetState)) return;
    this.invalid = false;
    this.contactRecorded = false;
    this.interacting = false;
    this.markAsPristine();
    this.commit(targetState, 'reset');
  }

  formResetCallback(): void {
    this.reset();
  }
  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
    this.requestUpdate();
  }

  protected override willUpdate(): void {
    if (this.initialized) return;
    this.active = this.getState();
    this.recorded = this.active;
    this.initialized = true;
  }

  protected override firstUpdated(): void {
    if (
      !this.label &&
      !this.getAttribute('aria-label') &&
      !this.getAttribute('aria-labelledby') &&
      !this.internals?.labels?.length
    )
      devWarn(
        'war-tri-state-checkbox',
        'No accessible name: set label, aria-label, aria-labelledby or a <label for>.',
      );
  }

  protected override updated(): void {
    this.syncTestHooks();
    this.internals?.setFormValue?.(this.formValue());
    const v = this.validity;
    this.internals?.setValidity?.(
      v.valid ? {} : { valueMissing: v.valueMissing, customError: v.customError },
      v.valid ? undefined : this.validationMessage,
    );
  }

  /** Mirrors the control state onto data-war-* attributes for deterministic tests. */
  private syncTestHooks(): void {
    const state = this.getState();
    const flag = (name: string, on: boolean) =>
      this.toggleAttribute(`data-war-${name}`, on);
    this.dataset.warState = state;
    flag('indeterminate', state === 'indeterminate');
    flag('checked', state === 'checked');
    flag('disabled', this.disabled || this.formDisabled);
    flag('readonly', this.readOnly);
    flag('invalid', this.showError() && !this.validity.valid);
  }

  private initialState(): WarTriState {
    return isState(this.defaultState) ? this.defaultState : 'unchecked';
  }

  private valueFor(state: WarTriState): string {
    if (state === 'checked') return this.checkedValue ?? 'checked';
    if (state === 'indeterminate')
      return this.indeterminateValue ?? 'indeterminate';
    return this.uncheckedValue ?? 'unchecked';
  }

  private detail(
    state: WarTriState,
    previousState: WarTriState,
    source: Source,
  ): WarTriStateChangeDetail {
    return {
      state,
      previousState,
      source,
      indeterminate: state === 'indeterminate',
      checked: state === 'checked',
      value: this.valueFor(state),
    };
  }

  /** Spoken name of a state in the active language (custom label or built-in). */
  getStateName(state: WarTriState = this.getState()): string {
    return (
      this.stateText(state) ||
      this.localize.message(
        state === 'checked'
          ? 'triStateChecked'
          : state === 'indeterminate'
            ? 'triStateIndeterminate'
            : 'triStateUnchecked',
      )
    );
  }

  /** The resolved language of this control. */
  get locale(): string {
    return this.localize.locale;
  }

  /** The resolved writing direction of this control. */
  get direction(): 'ltr' | 'rtl' {
    const computed =
      typeof getComputedStyle === 'function'
        ? getComputedStyle(this).direction
        : '';
    return computed === 'rtl' ? 'rtl' : this.localize.direction;
  }

  /** Localized "2 of 4 selected" summary with locale-formatted numbers. */
  formatSelectionSummary(selected: number, total: number): string {
    const format = new Intl.NumberFormat(this.localize.locale);
    return this.localize.message('triStateGroupSummary', {
      selected: format.format(selected),
      total: format.format(total),
    });
  }

  /** The submitted value of a state (checkedValue, indeterminateValue, uncheckedValue). */
  getSerializedValue(state: WarTriState = this.getState()): string {
    return this.valueFor(state);
  }

  private stateText(state: WarTriState): string {
    return (
      (state === 'checked'
        ? this.checkedLabel
        : state === 'indeterminate'
          ? this.indeterminateLabel
          : this.uncheckedLabel) || ''
    );
  }

  /** Name from aria-label, aria-labelledby, an associated <label>, then `label`. */
  private accessibleName(): string {
    const direct = this.getAttribute('aria-label');
    if (direct) return direct;
    const ids = this.getAttribute('aria-labelledby');
    if (ids) {
      const root = this.getRootNode() as Document | ShadowRoot;
      const text = ids
        .split(/\s+/)
        .map((id) => root.getElementById?.(id)?.textContent?.trim() ?? '')
        .filter(Boolean)
        .join(' ');
      if (text) return text;
    }
    const labels = this.internals?.labels
      ? Array.from(this.internals.labels)
      : [];
    const fromLabel = labels[0]?.textContent?.trim();
    return (
      fromLabel || this.label || this.localize.message('triStateCheckboxLabel')
    );
  }

  private updateIndicator(source = 'change'): void {
    const now = this.getState();
    if (this.trackHistory && this.recorded && this.recorded !== now)
      this.history.push({ from: this.recorded, to: now, at: Date.now(), source });
    if (this.announceChanges && this.initialized && this.recorded !== now) {
      const name = this.accessibleName();
      this.announcement = this.announcementFormatter
        ? this.announcementFormatter(now, name)
        : `${name}: ${this.getStateName(now)}`;
    }
    this.recorded = now;
    this.internals?.setFormValue?.(this.formValue());
    if (this.validationTiming === 'onChange' && this.validity.valueMissing)
      this.errorShown = true;
    else if (this.validity.valid) this.errorShown = false;
    this.requestUpdate('indeterminate', !this.indeterminate);
    this.requestUpdate();
  }

  private notifyProgrammatic(previous: WarTriState): void {
    const next = this.getState();
    if (previous === next) return;
    this.updateIndicator();
    if (this.initialized && !this.interacting)
      this.emit('change', this.detail(next, previous, 'programmatic'));
  }

  private commit(next: WarTriState, source: Source): void {
    const previous = this.getState();
    if (next === previous) return;
    if (source === 'reset' && this.controlled !== undefined) {
      const old = this.controlled;
      this.controlled = next;
      this.requestUpdate('state', old);
    }
    this.active = next;
    if (!this.initialized && source !== 'reset') this.initialized = true;
    this.updateIndicator();
    if (this.isConnected && this.initialized)
      this.emit('change', this.detail(next, previous, source));
  }

  private step(direction: 1 | -1, source: Source): void {
    if (this.disabled || this.formDisabled || this.readOnly) return;
    const configured = Array.isArray(this.cycleOrder)
      ? this.cycleOrder.filter(isState)
      : [];
    const order = configured.length ? [...new Set(configured)] : defaultOrder;
    const current = this.getState();
    const index = order.indexOf(current);
    const next =
      source !== 'programmatic' &&
      current === 'indeterminate' &&
      this.skipIndeterminateOnClick
        ? this.indeterminateTargetState === 'unchecked'
          ? 'unchecked'
          : 'checked'
        : order[
            index < 0
              ? direction === 1
                ? 0
                : order.length - 1
              : (index + direction + order.length) % order.length
          ]!;
    if (next === current) return;
    const user = source === 'pointer' || source === 'keyboard';
    this.interacting = true;
    try {
      const detail = this.detail(next, current, source);
      if (user && !this.emit('input', detail, { cancelable: true })) return;
      if (!this.emit('change', detail, { cancelable: user })) return;
      if (this.controlled === undefined) this.active = next;
      this.updateIndicator();
      if (user && this.getState() !== current) this.changedByUser = true;
    } finally {
      this.interacting = false;
    }
  }

  protected override render() {
    const state = this.getState();
    const label = this.label || this.localize.message('triStateCheckboxLabel');
    const stateText = this.stateText(state);
    return html`<div part="base" class="base"><button
      part="control"
      type="button"
      role="checkbox"
      aria-checked=${ariaChecked[state]}
      aria-readonly=${String(this.readOnly)}
      aria-invalid=${String(this.showError() && !this.validity.valid)}
      aria-required=${String(this.required)}
      aria-label=${this.getAttribute('aria-label') || this.getAttribute('aria-labelledby') || this.internals?.labels?.length ? this.accessibleName() : nothing}
      aria-describedby=${[this.description || this.querySelector(':scope > [slot=description]') ? 'desc' : '', this.showError() && !this.validity.valid ? 'err' : '', this.getAttribute('aria-describedby') ?? ''].filter(Boolean).join(' ') || nothing}
      ?disabled=${this.disabled || this.formDisabled}
      @click=${(event: MouseEvent) => this.step(event.shiftKey ? -1 : 1, event.detail ? 'pointer' : 'keyboard')}
      @keydown=${(event: KeyboardEvent) => {
        if (event.key === 'Enter') event.preventDefault();
      }}
      @blur=${() => {
        this.markAsTouched();
        if (this.validationTiming === 'onBlur' && !this.validity.valid)
          this.errorShown = true;
      }}
    >
      <span part="box" class="box"><span part="indicator" aria-hidden="true"
        style=${`transition: all ${this.animated && !WarTriStateCheckbox.testMode ? this.transitionDuration : 0}ms`}
        >${state === 'checked'
          ? html`<slot name="checked-icon">${this.checkedIcon}</slot>`
          : state === 'indeterminate'
            ? html`<slot name="indeterminate-icon">${this.indeterminateIcon}</slot>`
            : ''}</span></span
      >
      ${this.showStateBadge ? html`<span part="badge">${state}</span>` : nothing}
      <span part="label" dir="auto"><slot>${label}</slot>${stateText ? html`<span class="sr-only">, ${stateText}</span>` : nothing}${this.required && this.showRequiredIndicator ? html`<span part="required" aria-hidden="true"> *</span>` : nothing}</span>
    </button>${this.description || this.querySelector(':scope > [slot=description]')
      ? html`<div id="desc" part="description" dir="auto"><slot name="description" @slotchange=${() => this.requestUpdate()}>${this.description}</slot></div>`
      : nothing}${this.showError() && !this.validity.valid
      ? html`<div id="err" part="error" role="alert" dir="auto"><slot name="error">${this.validationMessage}</slot></div>`
      : nothing}${this.announceChanges
      ? html`<span class="sr-only" role="status" aria-live="polite">${this.announcement}</span>`
      : nothing}</div>`;
  }
}

defineWarElement('tri-state-checkbox', WarTriStateCheckbox);

/**
 * Registers the element under another prefix or in another registry
 * (for example a scoped registry or an iframe window) and returns its tag name.
 */
export function registerWarTriStateCheckbox(
  options: { prefix?: string; registry?: CustomElementRegistry } = {},
): string {
  return defineWarElement('tri-state-checkbox', WarTriStateCheckbox, options);
}

declare global {
  interface HTMLElementTagNameMap {
    'war-tri-state-checkbox': WarTriStateCheckbox;
  }
}
