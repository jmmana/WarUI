import { css, html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';

/**
 * A search field with a clear button.
 * @tag war-search-box
 * @fires war-input - The query changed. Detail: `{ value }`.
 * @fires war-search - Enter was pressed. Detail: `{ value }`.
 * @csspart label - Field label.
 * @csspart input - Native search field.
 * @csspart clear-button - Clear control.
 */
export class WarSearchBox extends WarElement {
  static override shadowRootOptions: ShadowRootInit = {
    ...WarElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override properties = {
    value: {},
    label: {},
    placeholder: {},
    accessibleName: { attribute: 'aria-label' },
    clearLabel: { attribute: 'clear-label' },
    disabled: { type: Boolean, reflect: true },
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
      .controls {
        display: flex;
        gap: var(--war-space-xs, 4px);
      }
      input,
      button {
        font: inherit;
        color: inherit;
        background: var(--war-color-surface, Canvas);
        border: 1px solid var(--war-color-border, GrayText);
        border-radius: var(--war-radius-sm, 4px);
        padding: 0.4em 0.55em;
        min-block-size: 44px;
      }
      input {
        flex: 1;
        min-inline-size: 0;
      }
      input::-webkit-search-cancel-button {
        display: none;
      }
      button {
        min-inline-size: 44px;
      }
    `,
  ];

  declare value: string;
  declare label: string;
  declare placeholder: string;
  declare accessibleName: string;
  declare clearLabel: string;
  declare disabled: boolean;

  private readonly localize = new LocalizeController(this);

  constructor() {
    super();
    this.value = '';
    this.label = '';
    this.placeholder = '';
    this.accessibleName = '';
    this.clearLabel = '';
    this.disabled = false;
  }

  /** Empties the query, notifies listeners and keeps focus in the field. */
  clear(): void {
    if (this.disabled || !this.value) return;
    this.value = '';
    this.renderRoot.querySelector('input')?.focus();
    this.emit('input', { value: this.value });
  }

  private readonly handleKey = (event: KeyboardEvent): void => {
    if (event.isComposing) return;
    if (event.key === 'Escape' && this.value) {
      event.preventDefault();
      event.stopPropagation();
      this.clear();
    } else if (event.key === 'Enter') {
      this.emit('search', { value: this.value });
    }
  };

  override render() {
    const name =
      this.accessibleName ||
      (this.label ? '' : this.localize.message('searchBoxLabel'));
    return html`
      ${this.label ? html`<label for="field" part="label">${this.label}</label>` : nothing}
      <div class="controls">
        <input
          id="field"
          part="input"
          type="search"
          .value=${live(this.value ?? '')}
          placeholder=${this.placeholder}
          aria-label=${ifDefined(name || undefined)}
          ?disabled=${this.disabled}
          @input=${(event: Event) => {
            this.value = (event.currentTarget as HTMLInputElement).value;
            this.emit('input', { value: this.value });
          }}
          @keydown=${this.handleKey}
        />
        ${
          this.value && !this.disabled
            ? html`<button
                type="button"
                part="clear-button"
                aria-label=${this.clearLabel || this.localize.message('searchBoxClear')}
                @click=${() => this.clear()}
              >
                ×
              </button>`
            : nothing
        }
      </div>
    `;
  }
}

defineWarElement('search-box', WarSearchBox);
