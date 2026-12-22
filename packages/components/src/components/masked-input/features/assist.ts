/** The format hint, the preview and the correction button, loaded when a property asks for one. */
import { html, nothing } from 'lit';
import type { MaskedInputHost } from '../masked-input-host.js';

/** A fix suggestion for a completed masked value, or an empty string. */
function getSuggestion(host: MaskedInputHost, swap: (value: string, raw: string) => string): string {
  if (!(host.touched && host.value && host.maskComplete)) return '';
  return host.guard(
    () => (host.suggestFix ? host.suggestFix(host.value, host.rawValue) : host.preset === 'card' ? swap(host.value, host.rawValue) : ''),
    '',
  );
}

/** The plain-words format hint and the formatted preview. */
function renderHintAndPreview(host: MaskedInputHost) {
  return html`${host.describe
    ? html`<div class="extra" part="format-hint"><slot name="tooltip">${host.pseudo(`${host.describeMask()}. Example: ${host.exampleValue()}`)}</slot></div>`
    : nothing}
    ${host.preview && host.value
      ? html`<output class="extra" part="preview">${host.preview.replace(/\{(value|raw|typed|date)\}/g, (_, key) =>
          key === 'date' ? host.formattedDate() : key === 'value' ? host.value : key === 'raw' ? host.rawValue : host.serialise(host.typedValue),
        )}</output>`
      : nothing}`;
}

/** The hint, the preview and the button that applies a suggested fix. */
export function render(host: MaskedInputHost, swap: (value: string, raw: string) => string) {
  const suggestion = getSuggestion(host, swap);
  return html`${renderHintAndPreview(host)}
    ${
      suggestion
        ? html`<button
            type="button"
            class="extra"
            part="suggestion"
            @click=${() => host.setValue(suggestion, { emit: true, history: true })}
          >
            ${host.i18n.message('maskedInputSuggestion', { value: host.run(suggestion).display })}
          </button>`
        : nothing
    }`;
}
