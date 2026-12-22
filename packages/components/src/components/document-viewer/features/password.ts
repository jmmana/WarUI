/**
 * DocumentViewer password prompt dialog overlay.
 * Roadmap IDs: DOCU-A01-F21.
 */
import { getViewerText } from '../viewer-texts.js';
import { html, nothing, type TemplateResult } from 'lit';
import type { WarDocumentViewer } from '../war-document-viewer.js';
import type { DocumentViewerInternals } from './internals.js';

const internal = (host: WarDocumentViewer) =>
  host as unknown as DocumentViewerInternals;

/** Returns the wrong-password message, with the limit when there is one. */
function getAttemptText(host: WarDocumentViewer, attempt: number): string {
  const max = host.maxPasswordAttempts;
  return max
    ? getViewerText(
        host,
        'documentViewerPasswordWrongOf',
        'Incorrect password (attempt {attempt} of {max})',
        { attempt, max },
      )
    : getViewerText(
        host,
        'documentViewerPasswordWrong',
        'Incorrect password (attempt {attempt})',
        { attempt },
      );
}

/** Renders the password prompt. */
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
    aria-label=${getViewerText(host, 'documentViewerPasswordRequired', 'Password required')}
    @submit=${(event: Event) => {
      event.preventDefault();
      const input = (event.target as HTMLFormElement).elements.namedItem(
        'password',
      ) as HTMLInputElement;
      submit(input.value);
    }}
  >
    <p>
      ${getViewerText(host, 'documentViewerPasswordProtected', 'This document is password protected.')}
    </p>
    ${
      request.reason === 'incorrect'
        ? html`<p class="error" role="alert">
            ${getAttemptText(host, request.attempt - 1)}
          </p>`
        : nothing
    }
    <input
      name="password"
      type="password"
      autocomplete="off"
      aria-label=${getViewerText(host, 'documentViewerPassword', 'Password')}
    />
    <button type="submit">
      ${getViewerText(host, 'documentViewerOpen', 'Open')}
    </button>
    <button type="button" @click=${cancel}>
      ${getViewerText(host, 'documentViewerCancel', 'Cancel')}
    </button>
  </form>`;
}
