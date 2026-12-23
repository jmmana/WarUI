import { html, nothing } from 'lit';
import { remainingPattern } from './mask-engine.js';
import { swappedFix } from './masked-input-constants.js';
import type { MaskedInputHost } from './masked-input-host.js';

/** Executes renderExtras for WarMaskedInput. */
export function renderExtras(host: MaskedInputHost) {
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
    ${host.renderFeature('assist', swappedFix)}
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
