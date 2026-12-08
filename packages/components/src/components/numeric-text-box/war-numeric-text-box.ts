import { css, html, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';

export interface WarNumericChangeDetail {
  value: number | null;
}

/**
 * A text field that holds a number or null, exposed as a spin button.
 * @tag war-numeric-text-box
 * @fires war-change - The committed value changed.
 * @csspart label - Field label.
 * @csspart input - Native field.
 * @csspart description - Helper text.
 */
export class WarNumericTextBox extends WarElement {
  static readonly formAssociated = true;

  static override shadowRootOptions: ShadowRootInit = {
    ...WarElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override properties = {
    name: { reflect: true },
    value: {
      converter: (text: string | null) =>
        text === null || text.trim() === '' ? null : Number(text),
    },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    integer: { type: Boolean },
    label: {},
    description: {},
    accessibleName: { attribute: 'aria-label' },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    plaintext: { type: Boolean, reflect: true },
    draft: { state: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
      }
      label {
        display: block;
      }
      input {
        font: inherit;
        color: inherit;
        background: var(--war-color-surface, Canvas);
        border: 1px solid var(--war-color-border, GrayText);
        border-radius: var(--war-radius-sm, 4px);
        padding: 0.4em 0.55em;
        inline-size: 100%;
        min-block-size: 44px;
      }
      input:disabled {
        opacity: 0.6;
      }
      :host([plaintext]) input {
        border-color: transparent;
        background: transparent;
        padding-inline: 0;
      }
    `,
  ];

  /** Key used in native form submission. */
  declare name: string;
  declare value: number | null;
  declare min: number | undefined;
  declare max: number | undefined;
  declare step: number;
  declare integer: boolean;
  declare label: string;
  declare description: string;
  declare accessibleName: string;
  declare disabled: boolean;
  declare readonly: boolean;
  declare plaintext: boolean;
  declare private draft: string | null;

  private readonly internals: ElementInternals | undefined =
    this.attachInternals?.();
  private initialValue: number | null = null;
  private formDisabled = false;

  constructor() {
    super();
    this.name = '';
    this.value = null;
    this.step = 1;
    this.integer = false;
    this.label = '';
    this.description = '';
    this.accessibleName = '';
    this.disabled = false;
    this.readonly = false;
    this.plaintext = false;
    this.draft = null;
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (typeof this.value !== 'number' || !Number.isFinite(this.value))
      this.value = null;
    if (changed.has('value')) this.draft = null;
  }

  protected override firstUpdated(): void {
    this.initialValue = this.value;
  }

  protected override updated(): void {
    this.syncForm();
  }

  private syncForm(): void {
    const off = this.disabled || this.formDisabled || this.value === null;
    this.internals?.setFormValue?.(off ? null : String(this.value));
  }

  formResetCallback(): void {
    this.draft = null;
    this.value = this.initialValue;
    this.requestUpdate();
  }

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
    this.requestUpdate();
  }

  private limit(value: number): number {
    let next = this.integer ? Math.round(value) : value;
    if (typeof this.min === 'number') next = Math.max(this.min, next);
    if (typeof this.max === 'number') next = Math.min(this.max, next);
    return next;
  }

  private change(value: number | null): void {
    this.draft = null;
    this.requestUpdate();
    if (value === this.value) return;
    this.value = value;
    this.syncForm();
    this.emit<WarNumericChangeDetail>('change', { value });
  }

  private commit(): void {
    if (this.draft === null || this.disabled || this.readonly) return;
    const text = this.draft.trim().replace(',', '.');
    if (!text) return this.change(null);
    const parsed = Number(text);
    this.change(Number.isFinite(parsed) ? this.limit(parsed) : this.value);
  }

  /** Moves the value by a number of steps; an empty field starts at zero. */
  stepBy(count: number): void {
    if (this.disabled || this.readonly || this.plaintext) return;
    this.commit();
    const step = this.step > 0 ? this.step : 1;
    const decimals = String(step).split('.')[1]?.length ?? 0;
    const current = this.value ?? 0;
    const places = Math.max(
      decimals,
      String(current).split('.')[1]?.length ?? 0,
    );
    const next = this.value === null ? 0 : current + count * step;
    this.change(this.limit(Number(next.toFixed(Math.min(places, 20)))));
  }

  private readonly handleKey = (event: KeyboardEvent): void => {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey)
      return;
    const steps: Record<string, number> = {
      ArrowUp: 1,
      ArrowDown: -1,
      PageUp: 10,
      PageDown: -10,
    };
    const count = steps[event.key];
    if (count) {
      event.preventDefault();
      this.stepBy(count);
    } else if (event.key === 'Enter') {
      this.commit();
      this.internals?.form?.requestSubmit();
    } else if (event.key === 'Escape') {
      this.draft = null;
      this.requestUpdate();
    } else if (event.key === 'Home' || event.key === 'End') {
      const bound = event.key === 'Home' ? this.min : this.max;
      if (typeof bound !== 'number' || this.disabled || this.readonly) return;
      event.preventDefault();
      this.change(bound);
    }
  };

  override render() {
    const text = this.draft ?? (this.value === null ? '' : String(this.value));
    return html`
      ${this.label ? html`<label for="field" part="label">${this.label}</label>` : nothing}
      <input
        id="field"
        part="input"
        type="text"
        role="spinbutton"
        inputmode=${this.integer ? 'numeric' : 'decimal'}
        autocomplete="off"
        .value=${live(text)}
        ?disabled=${this.disabled || this.formDisabled}
        ?readonly=${this.readonly || this.plaintext}
        aria-label=${ifDefined(this.accessibleName || undefined)}
        aria-describedby=${ifDefined(this.description ? 'description' : undefined)}
        aria-valuemin=${ifDefined(this.min)}
        aria-valuemax=${ifDefined(this.max)}
        aria-valuenow=${ifDefined(this.value ?? undefined)}
        @input=${(event: Event) => {
          // Native input events stay internal; consumers read war-change.
          this.draft = (event.currentTarget as HTMLInputElement).value;
        }}
        @blur=${() => this.commit()}
        @keydown=${this.handleKey}
      />
      ${this.description ? html`<div id="description" part="description">${this.description}</div>` : nothing}
    `;
  }
}

defineWarElement('numeric-text-box', WarNumericTextBox);
