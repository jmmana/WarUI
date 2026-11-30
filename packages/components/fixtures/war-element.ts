import { html } from 'lit';
import {
  defineWarElement,
  FormAssociatedMixin,
  WarElement,
} from '../dist/index.js';

class FormFixture extends FormAssociatedMixin(WarElement) {
  static override properties = {
    fieldLabel: { attribute: 'field-label' },
    options: { attribute: false },
  };

  declare fieldLabel: string;
  declare options: readonly string[];

  constructor() {
    super();
    this.fieldLabel = 'Entry';
    this.options = [];
  }

  private updateValue(event: Event): void {
    if (event.currentTarget instanceof HTMLInputElement)
      this.value = event.currentTarget.value;
  }

  override render() {
    return html`<input
      aria-label=${this.fieldLabel}
      .value=${this.value}
      ?disabled=${this.effectivelyDisabled}
      ?required=${this.required}
      @input=${this.updateValue}
    />`;
  }
}

defineWarElement('form-fixture', FormFixture);

const form = document.querySelector('form');
const output = document.querySelector('output');
if (form && output) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    output.textContent = String(new FormData(form).get('entry') ?? '');
  });
}
