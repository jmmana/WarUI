import { html, nothing } from 'lit';
import type { AutocompleteHost } from './autocomplete-host.js';
import { getEffectiveAutofill } from './autocomplete-multi-overflow.js';

/** Renders the ghost completion text. */
export function renderGhost(host: AutocompleteHost) {
  return host.pendingCompletion && getEffectiveAutofill(host) === 'ghost'
          ? html`<span
              part="ghost"
              aria-hidden="true"
              dir=${host.isRtl ? 'rtl' : 'ltr'}
              @click=${() => {
                if (host.ghostTapToAccept) host.acceptCompletion();
              }}
              ><span part="ghost-typed">${host.pendingCompletion.typed}</span
              >${host.pendingCompletion.suffix}</span
            >`
          : nothing;
}
