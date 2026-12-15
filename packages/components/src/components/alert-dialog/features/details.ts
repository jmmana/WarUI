/**
 * AlertDialog callout box, affected items list and expandable technical details.
 * Roadmap IDs: ALERT-A02-F07, ALERT-A02-F08, ALERT-A02-F11.
 */
import { css, html, nothing } from 'lit';
import {
  warAlertDialogCount,
  type WarAlertDialogLabels,
} from '../alert-dialog-i18n.js';
import type { WarAlertDialog } from '../war-alert-dialog.js';
import type { AlertDialogInternals } from './internals.js';

const internal = (host: WarAlertDialog) =>
  host as unknown as AlertDialogInternals;

export const styles = css`
  details {
    margin: 0 0 var(--_gap);
  }
  .callout {
    padding: 0.5rem 0.75rem;
    border-inline-start: 4px solid var(--_accent);
    background: var(--war-color-surface-variant);
  }
  pre {
    overflow: auto;
    max-block-size: 8rem;
    white-space: pre-wrap;
  }
`;

export function render(
  host: WarAlertDialog,
  where: 'top' | 'technical',
  text: WarAlertDialogLabels,
) {
  const self = internal(host);
  if (where === 'top') {
    return html`${
      host.callout
        ? html`<p class="callout" part="callout" role="note">
            ${host.callout}
          </p>`
        : nothing
    }${
      host.items.length
        ? html`<details class="items">
            <summary>
              ${warAlertDialogCount(
                self.language,
                host.items.length,
                text.item,
                text.items,
              )}
            </summary>
            <ul>
              ${host.items.map((item) => html`<li><bdi>${item}</bdi></li>`)}
            </ul>
          </details>`
        : nothing
    }`;
  }
  if (!host.errorCode && !host.details) return nothing;
  return html`<details class="technical">
    <summary>${text.details}</summary>
    ${host.errorCode ? html`<code>${host.errorCode}</code>` : nothing}
    <pre>${host.details}</pre>
  </details>`;
}
