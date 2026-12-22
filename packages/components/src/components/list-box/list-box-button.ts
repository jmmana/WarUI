import { html, nothing, type TemplateResult } from 'lit';
import type { ListBoxHost } from './list-box-host.js';

/** A small command button of the list; disabled with the list. */
export function renderButton(
  host: ListBoxHost,
  label: string,
  run: () => unknown,
  pressed?: boolean,
): TemplateResult {
  return html`<button
    type="button"
    part="button"
    aria-pressed=${pressed === undefined ? nothing : String(pressed)}
    ?disabled=${host.disabled || host.disabledByForm}
    @click=${() => void run()}
  >
    ${label}
  </button>`;
}
