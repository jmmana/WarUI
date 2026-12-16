import { css, html, nothing } from 'lit';
import type { WarTextBox } from '../war-text-box.js';
import type { TextBoxInternals } from './internals.js';

export const styles = css`
  input:-webkit-autofill {
    animation: war-autofill-start 1ms;
    box-shadow: 0 0 0 100vmax var(--war-textbox-autofill-bg, Field) inset;
  }
  input:not(:-webkit-autofill) {
    animation: war-autofill-end 1ms;
  }
  @keyframes war-autofill-start {
    from {
      opacity: 1;
    }
  }
  @keyframes war-autofill-end {
    from {
      opacity: 1;
    }
  }
  :host([data-autofilled]) .field {
    background: var(--war-textbox-autofill-bg, Field);
    border-inline-start-width: 4px;
  }
`;

/** Reacts to the animation the browser's autofill styles start. */
export function start(host: WarTextBox, event: AnimationEvent): void {
  if (!host.detectAutofill) return;
  const self = host as unknown as TextBoxInternals;
  const filled = event.animationName === 'war-autofill-start';
  if (!filled && event.animationName !== 'war-autofill-end') return;
  self.autofilled = filled;
  host.toggleAttribute('data-autofilled', filled);
  if (!filled) return;
  const input = host.inputElement;
  if (input && input.value !== self.text) self.edit(input);
  self.showErrors = true;
  self.emit('autofill', { value: self.text });
}

export function render(host: WarTextBox) {
  return (host as unknown as TextBoxInternals).autofilled &&
    host.announceAutofill
    ? html`<span class="hidden" role="status"
        >${host.label} filled automatically</span
      >`
    : nothing;
}
