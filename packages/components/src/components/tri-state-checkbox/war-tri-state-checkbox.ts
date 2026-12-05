import { css, html, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';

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
  };

  static override styles = css`
    :host {
      display: inline-block;
    }
    button {
      display: inline-flex;
      align-items: center;
      gap: 0.5em;
      min-block-size: 24px;
      min-inline-size: 24px;
      padding: 0.125em;
      background: transparent;
      border: 0;
      font: inherit;
      color: inherit;
    }
    button:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
    button:not(:disabled):not([aria-readonly='true']) {
      cursor: pointer;
    }
    [part='indicator'] {
      display: inline-grid;
      place-items: center;
      border: 1px solid currentColor;
      border-radius: 0.2em;
      inline-size: 1em;
      block-size: 1em;
      font-weight: bold;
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

  private readonly localize = new LocalizeController(this);
  private readonly internals = this.attachInternals?.();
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

  protected override willUpdate(_changes: PropertyValues<this>): void {
    if (this.initialized) return;
    this.active = this.getState();
    this.initialized = true;
  }

  protected override updated(): void {
    this.internals?.setFormValue?.(
      this.disabled || this.formDisabled ? null : this.value,
    );
    this.internals?.setValidity?.(
      this.invalid ? { customError: true } : {},
      this.invalid ? this.localize.message('triStateCheckboxLabel') : undefined,
    );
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

  private updateIndicator(): void {
    this.internals?.setFormValue?.(
      this.disabled || this.formDisabled ? null : this.value,
    );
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
    return html`<button
      part="control"
      type="button"
      role="checkbox"
      aria-checked=${ariaChecked[state]}
      aria-readonly=${String(this.readOnly)}
      aria-invalid=${String(this.invalid)}
      ?disabled=${this.disabled || this.formDisabled}
      @click=${(event: MouseEvent) => this.step(1, event.detail ? 'pointer' : 'keyboard')}
      @keydown=${(event: KeyboardEvent) => {
        if (event.key === 'Enter') event.preventDefault();
      }}
      @blur=${() => this.markAsTouched()}
    >
      <span part="indicator" aria-hidden="true"
        >${state === 'checked' ? '✓' : state === 'indeterminate' ? '−' : ''}</span
      >
      <span part="label">${label}</span>
    </button>`;
  }
}

defineWarElement('tri-state-checkbox', WarTriStateCheckbox);

declare global {
  interface HTMLElementTagNameMap {
    'war-tri-state-checkbox': WarTriStateCheckbox;
  }
}
