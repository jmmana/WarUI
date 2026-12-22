/** What the stage shows while there are no pages. */
import { html, nothing, type TemplateResult } from 'lit';
import type { PdfViewerApi } from './pdf-viewer-api.js';

/** Sends the typed password and opens the document again. */
function handleUnlock(host: PdfViewerApi, event: Event): void {
  event.preventDefault();
  const input = (event.target as HTMLFormElement).querySelector('input')!;
  if (!input.value) return input.focus();
  host.password = input.value;
  void host.reload();
}

function renderPassword(host: PdfViewerApi): TemplateResult {
  return html`<form
    class="password"
    part="password"
    @submit=${(event: Event) => handleUnlock(host, event)}
  >
    <label for="password">${host.getText('pdfViewerPasswordPrompt')}</label>
    <input
      id="password"
      type="password"
      autocomplete="off"
      aria-invalid=${host.isPasswordWrong}
      aria-describedby=${host.isPasswordWrong ? 'wrong' : nothing}
    />
    ${
      host.isPasswordWrong
        ? html`<p class="error" id="wrong" role="alert">
            ${host.getText('pdfViewerPasswordWrong')}
          </p>`
        : nothing
    }
    <button type="submit" class="action">
      ${host.getText('pdfViewerPasswordOpen')}
    </button>
  </form>`;
}

function renderError(host: PdfViewerApi): TemplateResult {
  const missing = host.errorKind === 'no-engine';
  return html`<div role="alert">
    <p class="error" part="error">
      ${host.getText(missing ? 'pdfViewerNoEngine' : 'pdfViewerLoadError')}
    </p>
    ${
      missing
        ? nothing
        : html`<button
            type="button"
            class="action"
            part="retry"
            @click=${() => void host.reload()}
          >
            ${host.getText('pdfViewerRetry')}
          </button>`
    }
  </div>`;
}

function renderLoading(host: PdfViewerApi): TemplateResult {
  const percent = Math.round(host.progress * 100);
  return html`<div role="status">
    <span class="spinner" aria-hidden="true"></span>
    <p>
      ${
        percent
          ? host.getText('pdfViewerLoadingPercent', { percent })
          : host.getText('pdfViewerLoading')
      }
    </p>
  </div>`;
}

/** Renders the empty, loading, password or error message. */
export function renderStatus(host: PdfViewerApi): TemplateResult {
  const state = host.viewerState;
  return html`<div class="status" part="status">
    ${
      state === 'password'
        ? renderPassword(host)
        : state === 'error'
          ? renderError(host)
          : state === 'loading'
            ? renderLoading(host)
            : html`<slot name="empty"
                ><p>${host.getText('pdfViewerEmpty')}</p></slot
              >`
    }
  </div>`;
}
