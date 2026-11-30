import { html } from 'lit';
import {
  defineWarElement,
  FormAssociatedMixin,
  WarElement,
} from '../dist/index.js';

/**
 * Test-only element used to exercise wrapper generation.
 * @tag war-fixture
 * @attr {string} label - Accessible input label.
 * @attr {boolean} active - Whether the fixture is active.
 * @slot - Default content.
 * @slot extra - Additional content.
 * @fires {CustomEvent<{value:string}>} war-change - A user changed the value.
 */
export class WarFixture extends FormAssociatedMixin(WarElement) {
  static override readonly formAssociated = true;

  static override properties = {
    label: { type: String, reflect: true },
    active: { type: Boolean, reflect: true },
    settings: { attribute: false },
  };

  declare label: string;
  declare active: boolean;
  declare settings: Record<string, unknown>;

  constructor() {
    super();
    this.label = 'Fixture value';
    this.active = false;
    this.settings = {};
  }

  private updateValue(event: Event): void {
    if (event.currentTarget instanceof HTMLInputElement) {
      this.value = event.currentTarget.value;
      this.emit('change', { value: this.value });
    }
  }

  override render() {
    return html`
      <input
        aria-label=${this.label}
        .value=${this.value}
        ?disabled=${this.effectivelyDisabled}
        @input=${this.updateValue}
      />
      <slot></slot>
      <slot name="extra"></slot>
    `;
  }
}

defineWarElement('fixture', WarFixture);
