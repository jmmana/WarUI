/** The free-text input shown when the "other" option is chosen. */
import { html, nothing } from 'lit';
import type { WarRadioGroup } from '../war-radio-group.js';
import { radioGroupOtherValue } from '../logic.js';
import type { RadioGroupInternals } from './internals.js';

export function render(host: WarRadioGroup) {
  const h = host as unknown as RadioGroupInternals;
  return h.allowOther && h.value === radioGroupOtherValue
    ? html`<input
        class="other"
        type="text"
        aria-label=${h.text('otherInput')}
        .value=${h.otherText}
        ?readonly=${h.readOnly}
        ?disabled=${h.effectivelyDisabled}
        @change=${(event: Event) => event.stopPropagation()}
        @input=${(event: Event) => {
          h.otherText = (event.target as HTMLInputElement).value;
        }}
      />`
    : nothing;
}
