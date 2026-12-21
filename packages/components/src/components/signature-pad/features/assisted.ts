/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument */
import { html, nothing } from 'lit';

type Host = Record<string, any>;

/** Renders the assisted-signature note, typed and spoken alternatives, and the audit line. */
export function render(host: Host) {
  const note = host.assistedNote;
  return html`<div part="assisted">
    <p part="statement" role="note">
      ${host.text('signatureAssistedStatement')}
    </p>
    <div class="toolbar">
      <button
        type="button"
        data-action="type"
        ?disabled=${host.locked}
        @click=${() => (host.mode = 'type')}
      >
        ${host.text('signatureTyped')}
      </button>
      ${
        host.canListen
          ? html`<button
              type="button"
              data-action="speak"
              ?disabled=${host.locked}
              @click=${() => void host.listen().catch(() => undefined)}
            >
              ${host.text('signatureSpeak')}
            </button>`
          : nothing
      }
    </div>
    ${
      note
        ? html`<p part="audit" role="status">
            ${host.text('signatureAuditNote', {
              method: host.text(
                `signatureMethod${note.method === 'voice' ? 'Voice' : 'Typed'}`,
              ),
              time: note.at,
            })}
          </p>`
        : nothing
    }
  </div>`;
}
