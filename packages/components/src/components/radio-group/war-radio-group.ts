import { css, html, nothing, type PropertyValues } from 'lit';
import { live } from 'lit/directives/live.js';
import { defineWarElement } from '../../base/registration.js';
import { FormAssociatedMixin } from '../../base/form-associated.js';
import { WarElement } from '../../base/war-element.js';

export interface WarRadioGroupOption {
  value: string;
  label?: string;
  description?: string;
  disabled?: boolean;
}

export interface WarRadioGroupChangeDetail {
  value: string;
  previousValue: string;
}

/**
 * Single choice among options, as radio buttons or a segmented control.
 * @tag war-radio-group
 * @fires {CustomEvent<WarRadioGroupChangeDetail>} war-change - The user chose another option. In controlled mode apply `detail.value` yourself.
 * @slot - `<option value data-description disabled>` children, used when `options` is not set.
 * @csspart group - The radio group container.
 * @csspart legend - The group label.
 * @csspart hint - The group hint.
 * @csspart option - One option label.
 */
export class WarRadioGroup extends FormAssociatedMixin(WarElement) {
  static override properties = {
    options: { attribute: false },
    label: { type: String },
    hint: { type: String },
    orientation: { type: String, reflect: true },
    variant: { type: String, reflect: true },
    controlled: { type: Boolean, reflect: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      .legend {
        font-weight: var(--war-font-weight-bold, 700);
        margin-block-end: var(--war-space-xs);
      }
      .hint,
      .description {
        display: block;
        font-size: var(--war-font-size-sm);
        color: var(--war-color-on-surface);
        opacity: 0.8;
      }
      .options {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-sm);
      }
      :host([orientation='horizontal']) .options {
        flex-direction: row;
        flex-wrap: wrap;
      }
      label {
        display: flex;
        align-items: flex-start;
        gap: var(--war-space-xs);
        cursor: pointer;
      }
      label[data-disabled] {
        opacity: 0.5;
        cursor: not-allowed;
      }
      input {
        margin: 0;
        margin-block-start: 0.2em;
        accent-color: var(--war-color-primary);
      }
      :host([variant='segmented']) .options {
        display: inline-flex;
        flex-direction: row;
        flex-wrap: nowrap;
        gap: 0;
        padding: 2px;
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm);
        background: var(--war-color-surface);
      }
      :host([variant='segmented']) label {
        position: relative;
        padding: var(--war-space-xs) var(--war-space-sm);
        border-radius: var(--war-radius-sm);
      }
      :host([variant='segmented']) input {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        margin: 0;
        opacity: 0;
        cursor: inherit;
      }
      :host([variant='segmented']) label[data-checked] {
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
      }
      :host([variant='segmented']) label[data-checked] .description {
        color: inherit;
      }
      :host([variant='segmented']) label:focus-within {
        outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
          var(--war-focus-ring-color, var(--war-color-focus-ring));
      }
    `,
  ];

  /** Options as data; takes precedence over `<option>` children. */
  declare options: readonly WarRadioGroupOption[] | undefined;
  /** Visible group label and accessible name. */
  declare label: string;
  declare hint: string;
  declare orientation: 'vertical' | 'horizontal';
  declare variant: 'radio' | 'segmented';
  /** The selection only changes when `value` is assigned. */
  declare controlled: boolean;

  private readonly observer =
    typeof MutationObserver === 'undefined'
      ? undefined
      : new MutationObserver(() => this.requestUpdate());

  constructor() {
    super();
    this.options = undefined;
    this.label = '';
    this.hint = '';
    this.orientation = 'vertical';
    this.variant = 'radio';
    this.controlled = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.observer?.observe(this, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['value', 'disabled', 'label', 'data-description'],
    });
  }

  override disconnectedCallback(): void {
    this.observer?.disconnect();
    super.disconnectedCallback();
  }

  private get items(): readonly WarRadioGroupOption[] {
    if (this.options) return this.options;
    return [...this.querySelectorAll(':scope > option')].map((node) => {
      const text = node.textContent?.trim() ?? '';
      return {
        value: node.getAttribute('value') ?? text,
        label: node.getAttribute('label') ?? text,
        description: node.getAttribute('data-description') ?? undefined,
        disabled: node.hasAttribute('disabled'),
      };
    });
  }

  private inputs(): HTMLInputElement[] {
    return [...this.renderRoot.querySelectorAll('input')];
  }

  /** Focuses the selected option, or the first enabled one. */
  override focus(options?: FocusOptions): void {
    this.inputs()
      .find((input) => input.tabIndex === 0)
      ?.focus(options);
  }

  private select(value: string): void {
    const previousValue = this.value;
    if (value === previousValue || this.effectivelyDisabled) return;
    if (!this.controlled) this.value = value;
    // Re-render so a controlled group restores the native checked state.
    this.requestUpdate();
    this.emit<WarRadioGroupChangeDetail>('change', { value, previousValue });
  }

  private handleKey(event: KeyboardEvent): void {
    const rtl = this.direction === 'rtl';
    const steps: Record<string, number> = {
      ArrowDown: 1,
      ArrowUp: -1,
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
    };
    const step = steps[event.key];
    const edge = event.key === 'Home' || event.key === 'End';
    if (step === undefined && !edge) return;
    event.preventDefault();
    const enabled = this.inputs().filter((input) => !input.disabled);
    const at = enabled.indexOf(event.target as HTMLInputElement);
    const next =
      step === undefined
        ? enabled.at(event.key === 'Home' ? 0 : -1)
        : enabled[(at + step + enabled.length) % enabled.length];
    if (!next) return;
    next.focus();
    this.select(next.value);
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    const missing = this.required && !this.value && !this.effectivelyDisabled;
    this.setValidity(
      missing ? { valueMissing: true } : {},
      missing ? 'Select an option.' : '',
      this.inputs()[0],
    );
  }

  override render() {
    const items = this.items;
    const disabled = this.effectivelyDisabled;
    const enabled = items.filter((item) => !item.disabled);
    const tabStop =
      enabled.find((item) => item.value === this.value) ?? enabled[0];
    return html`
      ${
        this.label
          ? html`<div class="legend" part="legend" id="legend">
              ${this.label}
            </div>`
          : nothing
      }
      ${
        this.hint
          ? html`<div class="hint" part="hint" id="hint">${this.hint}</div>`
          : nothing
      }
      <div
        class="options"
        part="group"
        role="radiogroup"
        aria-labelledby=${this.label ? 'legend' : nothing}
        aria-label=${
          this.label ? nothing : (this.getAttribute('aria-label') ?? nothing)
        }
        aria-describedby=${this.hint ? 'hint' : nothing}
        aria-orientation=${
          this.variant === 'segmented' ? 'horizontal' : this.orientation
        }
        aria-required=${this.required ? 'true' : nothing}
        aria-disabled=${disabled ? 'true' : nothing}
        @keydown=${(event: KeyboardEvent) => this.handleKey(event)}
      >
        ${items.map((item, index) => {
          const checked = item.value === this.value;
          const off = disabled || Boolean(item.disabled);
          return html`<label
            part="option"
            ?data-checked=${checked}
            ?data-disabled=${off}
          >
            <input
              type="radio"
              name="option"
              .value=${item.value}
              .checked=${live(checked)}
              ?disabled=${off}
              tabindex=${item === tabStop ? 0 : -1}
              aria-labelledby=${`label-${index}`}
              aria-describedby=${
                item.description ? `description-${index}` : nothing
              }
              @change=${(event: Event) => {
                event.stopPropagation();
                this.select(item.value);
              }}
            />
            <span>
              <span id=${`label-${index}`}>${item.label ?? item.value}</span>
              ${
                item.description
                  ? html`<span class="description" id=${`description-${index}`}
                      >${item.description}</span
                    >`
                  : nothing
              }
            </span>
          </label>`;
        })}
      </div>
    `;
  }
}

defineWarElement('radio-group', WarRadioGroup);
