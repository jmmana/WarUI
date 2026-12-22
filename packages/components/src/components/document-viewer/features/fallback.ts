/**
 * DocumentViewer error and unsupported-format fallback overlay.
 * Roadmap IDs: DOCU-A01-F11, DOCU-A02-F14.
 */
import { getViewerText } from '../viewer-texts.js';
import { html, nothing, type TemplateResult } from 'lit';
import type { WarDocumentViewer } from '../war-document-viewer.js';
import type { DocumentViewerInternals } from './internals.js';

const internal = (host: WarDocumentViewer) =>
  host as unknown as DocumentViewerInternals;

/** Renders a host-supplied fallback template with document metadata and download trigger. */
function renderCustomFallback(host: WarDocumentViewer, custom: NonNullable<NonNullable<WarDocumentViewer['fallback']>['template']>, facts: DocumentViewerInternals['lastFacts'], size: number, reason: string, code: string): TemplateResult {
  return html`<div
      class="overlay error fallback"
      part="fallback"
      role="alert"
    >
      ${custom({
        fileName: facts.fileName || getViewerText(host, 'documentViewerUntitled', 'Untitled'),
        fileSize: size,
        format: facts.format ?? getViewerText(host, 'documentViewerUnknown', 'unknown'),
        mimeType: facts.mimeType,
        reason,
        download: () => host.download(),
      })}
      <p class="error-code" data-code=${code} hidden>${code}</p>
    </div>`;
}

/** Renders the fallback metadata definition list (file name, size, type, reason). */
function renderFallbackFacts(host: WarDocumentViewer, isFallback: boolean, facts: DocumentViewerInternals['lastFacts'], size: number, reason: string) {
  return (
      isFallback
        ? html`<dl class="fallback-facts">
            <dt>${getViewerText(host, 'documentViewerFile', 'File')}</dt>
            <dd class="fact-name">${facts.fileName || getViewerText(host, 'documentViewerUntitled', 'Untitled')}</dd>
            <dt>${getViewerText(host, 'documentViewerSize', 'Size')}</dt>
            <dd class="fact-size">${getViewerText(host, 'documentViewerLoadedBytes', '{loaded} bytes', { loaded: size })}</dd>
            <dt>${getViewerText(host, 'documentViewerType', 'Type')}</dt>
            <dd class="fact-type">${facts.format ?? getViewerText(host, 'documentViewerUnknown', 'unknown')}</dd>
            <dt>${getViewerText(host, 'documentViewerReason', 'Reason')}</dt>
            <dd class="fact-reason">${reason}</dd>
          </dl>`
        : nothing
    );
}

/** Renders the error overlay, with the file facts when the format cannot be shown. */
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
    ? getViewerText(host, 'documentViewerPolicy', 'policy {rule}', { rule: error.subtype.slice(7) })
    : self.message(error);
  const custom = host.fallback?.template;
  if (isFallback && custom) return renderCustomFallback(host, custom, facts, size, reason, error.code);
  return html`<div
    class="overlay error ${isFallback ? 'fallback' : ''}"
    part="error"
    role="alert"
  >
    <p>${self.message(error)}</p>
    ${renderFallbackFacts(host, isFallback, facts, size, reason)}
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
            ${getViewerText(host, 'documentViewerDownload', 'Download')}
          </button>`
        : nothing
    }
    <button
      type="button"
      data-action="retry"
      @click=${() => void host.reload().catch(() => undefined)}
    >
      ${getViewerText(host, 'documentViewerRetry', 'Retry')}
    </button>
  </div>`;
}
