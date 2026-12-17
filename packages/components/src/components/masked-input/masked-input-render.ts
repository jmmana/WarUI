import { html, nothing } from 'lit';
import { remainingPattern } from './mask-engine.js';
import { swappedFix } from './masked-input-constants.js';
import type { MaskedInputHost } from './masked-input-host.js';
import type { WarMaskedInput } from './war-masked-input.js';

/** Computes a fix suggestion for a completed masked value when enabled. */
function resolveMaskedSuggestion(host: MaskedInputHost): string {
  if (!(host.touched && host.value && host.maskComplete)) return '';
  return host.guard(
    () => (host.suggestFix ? host.suggestFix(host.value, host.rawValue) : host.preset === 'card' ? swappedFix(host.value, host.rawValue) : ''),
    '',
  );
}

/** Renders the format-hint tooltip and formatted preview output blocks. */
function renderFormatHintAndPreview(host: MaskedInputHost) {
  return html`${host.describe
    ? html`<div class="extra" part="format-hint"><slot name="tooltip">${host.pseudo(`${host.describeMask()}. Example: ${host.exampleValue()}`)}</slot></div>`
    : nothing}
    ${host.preview && host.value
      ? html`<output class="extra" part="preview">${host.preview.replace(/\{(value|raw|typed|date)\}/g, (_, key) =>
          key === 'date' ? host.formattedDate() : key === 'value' ? host.value : key === 'raw' ? host.rawValue : host.serialise(host.typedValue),
        )}</output>`
      : nothing}`;
}

/** Executes renderExtras for WarMaskedInput. */
export function renderExtras(host: MaskedInputHost) {
  const suggestion = resolveMaskedSuggestion(host);
  return html`${
      host.ghost
        ? html`<span class="ghost" part="placeholder" aria-hidden="true"
            ><i>${host.value}</i
            >${remainingPattern(host.value, host.slotsFor(), host.placeholderChar)}</span
          >`
        : nothing
    }
    ${host.layout ? host.renderFeature('boxes') : nothing}
    ${host.value ? nothing : html`<slot name="empty"></slot>`}
    ${host.renderFeature('remaining')}
    ${renderFormatHintAndPreview(host)}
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
    }
    ${
      host.seconds
        ? html`<div class="extra" part="lock" role="status">
            ${host.i18n.message('maskedInputLocked', { seconds: host.seconds })}
          </div>`
        : nothing
    }
    ${host.failure ? html`<div class="extra" part="failure" role="alert">${host.failure}</div>` : nothing}
    ${host.debug ? html`<pre class="extra" part="debug">${JSON.stringify(host.getDiagnostics(), null, 1)}</pre>` : nothing}
    <span class="sr" part="mask-announcer" role="status"
      >${
        host.announceLevel === 'off'
          ? ''
          : host.spoken.startsWith('maskedInput')
            ? host.i18n.message(host.spoken)
            : host.spoken
      }</span
    >`;
}
