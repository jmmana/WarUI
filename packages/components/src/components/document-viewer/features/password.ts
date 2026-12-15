/**
 * DocumentViewer password prompt dialog overlay.
 * Roadmap IDs: DOCU-A01-F21.
 */
import { html, nothing, type TemplateResult } from 'lit';
import type { WarDocumentViewer } from '../war-document-viewer.js';
import type { DocumentViewerInternals } from './internals.js';

const internal = (host: WarDocumentViewer) =>
  host as unknown as DocumentViewerInternals;

export function render(host: WarDocumentViewer): TemplateResult {
  const request = host.passwordPrompt;
  if (!request) return html``;
  const self = internal(host);
  const submit = (value: string): void => self.resolvePassword(value);
  const cancel = (): void => host.cancelLoad();
  if (host.passwordPromptTemplate)
    return host.passwordPromptTemplate({ ...request, submit, cancel });
  return html`<form
    class="overlay password"
    part="password"
    role="dialog"
    aria-label="Password required"
    @submit=${(event: Event) => {
      event.preventDefault();
      const input = (event.target as HTMLFormElement).elements.namedItem(
        'password',
      ) as HTMLInputElement;
      submit(input.value);
    }}
  >
    <p>This document is password protected.</p>
    ${
      request.reason === 'incorrect'
        ? html`<p class="error" role="alert">
            Incorrect password (attempt
            ${request.attempt - 1}${
              host.maxPasswordAttempts
                ? ` of ${host.maxPasswordAttempts}`
                : ''
            })
          </p>`
        : nothing
    }
    <input
      name="password"
      type="password"
      autocomplete="off"
      aria-label="Password"
    />
    <button type="submit">Open</button>
    <button type="button" @click=${cancel}>Cancel</button>
  </form>`;
}
