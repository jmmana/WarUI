/**
 * DocumentViewer error and unsupported-format fallback overlay.
 * Roadmap IDs: DOCU-A01-F11, DOCU-A02-F14.
 */
import { html, nothing, type TemplateResult } from 'lit';
import type { WarDocumentViewer } from '../war-document-viewer.js';
import type { DocumentViewerInternals } from './internals.js';

const internal = (host: WarDocumentViewer) =>
  host as unknown as DocumentViewerInternals;

export function render(host: WarDocumentViewer): TemplateResult {
  const error = host.lastError;
  if (!error) return html``;
  const self = internal(host);
  if (host.errorTemplate) return host.errorTemplate(self.templateContext());
  const facts = self.lastFacts;
  const isFallback = [
    'unsupported-type',
    'too-large',
    'password',
    'decoder',
  ].includes(error.code);
  const size = self.lastBytes?.byteLength ?? 0;
  const reason = error.subtype?.startsWith('policy:')
    ? `policy ${error.subtype.slice(7)}`
    : self.message(error);
  const custom = host.fallback?.template;
  if (isFallback && custom)
    return html`<div
      class="overlay error fallback"
      part="fallback"
      role="alert"
    >
      ${custom({
        fileName: facts.fileName || 'Untitled',
        fileSize: size,
        format: facts.format ?? 'unknown',
        mimeType: facts.mimeType,
        reason,
        download: () => host.download(),
      })}
      <p class="error-code" data-code=${error.code} hidden>${error.code}</p>
    </div>`;
  return html`<div
    class="overlay error ${isFallback ? 'fallback' : ''}"
    part="error"
    role="alert"
  >
    <p>${self.message(error)}</p>
    ${
      isFallback
        ? html`<dl class="fallback-facts">
            <dt>File</dt>
            <dd class="fact-name">${facts.fileName || 'Untitled'}</dd>
            <dt>Size</dt>
            <dd class="fact-size">${size} bytes</dd>
            <dt>Type</dt>
            <dd class="fact-type">${facts.format ?? 'unknown'}</dd>
            <dt>Reason</dt>
            <dd class="fact-reason">${reason}</dd>
          </dl>`
        : nothing
    }
    <p class="error-code" data-code=${error.code}>
      ${error.code}${error.status ? ` ${error.status}` : ''}${
        error.subtype ? ` / ${error.subtype}` : ''
      }
    </p>
    ${
      isFallback && self.lastBytes && host.fallback?.showDownload !== false
        ? html`<button
            type="button"
            data-action="download"
            @click=${() => host.download()}
          >
            Download
          </button>`
        : nothing
    }
    <button
      type="button"
      data-action="retry"
      @click=${() => void host.reload().catch(() => undefined)}
    >
      Retry
    </button>
  </div>`;
}
