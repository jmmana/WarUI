import { html, nothing, type TemplateResult } from 'lit';

import type { WarTextAreaHost } from './text-area-host.js';

/** Render the speech status section. @exception default-path */
export function renderSpeechStatus(host: WarTextAreaHost): TemplateResult<1> | typeof nothing {
  return host.speechStatusMessage
            ? html`<p
              class=${`speech-status ${ host.dictationState === 'error' || host.speakingState === 'error'
                    ? 'is-error'
                    : ''
                }`}
            >
              ${host.speechStatusMessage}
            </p>`
            : nothing;
}
