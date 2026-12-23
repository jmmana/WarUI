import { getViewerText } from './viewer-texts.js';
import { handleFilePick, handleDragEnter, handleDragOver, handleDragLeave, handleFileDrop } from './document-viewer-files.js';
import { html, nothing } from 'lit';
import '../../base/registration.js';
import '../../base/war-element.js';
import './viewer-decoders.js';
import './viewer-extend.js';
import './viewer-formats.js';
import { formatFromHint } from './viewer-format.js';
import './viewer-loader.js';
import './viewer-styles.js';
import { WarDocumentViewerError, type WarDocumentViewerInfo, type WarDocumentViewerLoadState, type WarDocumentViewerTemplateContext } from './viewer-types.js';
import './viewer-render-math.js';
import './viewer-render.js';
import '../../base/features.js';

/** Alias so generated wrappers can import the bare Lit type by a prefixed name. */
import { type DocumentViewerHost } from './document-viewer-host.js';
import { getDocumentViewerInternals } from './document-viewer-internals.js';
import { DEFAULT_MESSAGES, EXTENSION_ACCEPT, type WarDocumentViewerTemplateResult } from './document-viewer-constants.js';
import './document-viewer-controls.js';

/** Executes formatErrorMessage for WarDocumentViewer. */
export function formatErrorMessage(host: DocumentViewerHost, error: WarDocumentViewerError): string {
  return (
    host.errorMessages?.[error.code] ??
    getViewerText(host, `documentViewerError_${error.code}`, DEFAULT_MESSAGES[error.code])
  );

}

/** Executes createTemplateContext for WarDocumentViewer. */
export function createTemplateContext(host: DocumentViewerHost): WarDocumentViewerTemplateContext {
  return {
    state: host.loadState,
    progress: host.loadProgress,
    error: host.lastError,
  };

}

/** Executes renderLoadProgress for WarDocumentViewer. */
export function renderLoadProgress(host: DocumentViewerHost): WarDocumentViewerTemplateResult {
  const p = host.loadProgress;
  if (host.progressTemplate) return host.progressTemplate(p);
  const text =
    p.percent !== null
      ? `${p.percent}%`
      : getViewerText(host, 'documentViewerLoadedBytes', '{loaded} bytes', { loaded: p.loaded });
  return host.progressStyle === 'text'
    ? html`<span class="progress-text">${text}</span>`
    : html`<progress
          class="progress-bar"
          max="100"
          aria-label=${getViewerText(host, 'documentViewerLoadingProgress', 'Loading progress')}
          value=${p.percent ?? nothing}
        ></progress
        ><span class="progress-text">${text}</span>`;

}

/** Executes renderLoadingOverlay for WarDocumentViewer. */
export function renderLoadingOverlay(host: DocumentViewerHost): WarDocumentViewerTemplateResult | typeof nothing {
  if (host.loadingTemplate) return host.loadingTemplate(createTemplateContext(host));
  if (!host.showLoadingIndicator) return nothing;
  return html`<div
    class="overlay loading ${host.documentInfo ? 'over-document' : ''}"
    part="loading"
    role="status"
  >
    <span>${getViewerText(host, 'documentViewerLoading', 'Loading document')}</span>${renderLoadProgress(host)}
  </div>`;

}

/** Executes resolvePassword for WarDocumentViewer. */
export function resolvePassword(host: DocumentViewerHost, value: string | null): void {
  const internals = getDocumentViewerInternals(host);
  internals.passwordResolve?.(value);

}

/** Executes message for WarDocumentViewer. */
export function message(host: DocumentViewerHost, error: WarDocumentViewerError): string {
  return formatErrorMessage(host, error);

}

/** Executes templateContext for WarDocumentViewer. */
export function templateContext(host: DocumentViewerHost): WarDocumentViewerTemplateContext {
  return createTemplateContext(host);

}

/** Executes getLastBytes for WarDocumentViewer. */
export function getLastBytes(host: DocumentViewerHost): Uint8Array | null {
  const internals = getDocumentViewerInternals(host);
  return internals.lastBytes;

}

/** Executes getLastFacts for WarDocumentViewer. */
export function getLastFacts(host: DocumentViewerHost): { fileName: string; mimeType: string; format?: string; } {
  const internals = getDocumentViewerInternals(host);
  return internals.lastFacts;

}

/** Executes renderViewer for WarDocumentViewer. */
/** Renders the top document bar with title, capabilities, file-open control, and cancel button. */
function renderViewerBar(host: DocumentViewerHost, state: WarDocumentViewerLoadState, info: WarDocumentViewerInfo | null): WarDocumentViewerTemplateResult {
  return html`
    <div class="bar" part="bar">
      <span class="title" part="title"
        >${info ? info.fileName || getViewerText(host, 'documentViewerUntitled', 'Untitled') : ''}</span
      >
      ${Object.entries(host.capabilities ?? {})
        .filter(([, on]) => on)
        .map(
          ([name]) =>
            html`<span class="cap" data-capability=${name}>${name}</span>`,
        )}
      ${host.renderFeature('fileDrop', 'open')}
      ${
        host.showCancelButton && state === 'loading'
          ? html`<button
              type="button"
              data-action="cancel"
              @click=${() => host.cancelLoad()}
            >
              ${getViewerText(host, 'documentViewerCancel', 'Cancel')}
            </button>`
          : nothing
      }
    </div>
  `;
}

/** Executes renderViewer. */
export function renderViewer(host: DocumentViewerHost): WarDocumentViewerTemplateResult {
  const state = host.loadState;
  const info = host.documentInfo;
  return html`<div
    class="viewer"
    part="viewer"
    data-state=${state}
    @dragenter=${(e: DragEvent) => handleDragEnter(host, e)}
    @dragover=${(e: DragEvent) => handleDragOver(host, e)}
    @dragleave=${() => handleDragLeave(host)}
    @drop=${(e: DragEvent) => handleFileDrop(host, e)}
  >
    ${renderViewerBar(host, state, info)}
    <input
      type="file"
      hidden
      accept=${formatAcceptAttribute(host) || nothing}
      @change=${(e: Event) => handleFilePick(host, e)}
    />
    ${
      host.rejection
        ? html`<div class="rejection" part="rejection" role="alert">
            ${formatErrorMessage(host, host.rejection)}
          </div>`
        : nothing
    }
    <div class="pages" part="pages"></div>
    ${
      state === 'idle'
        ? html`<div class="empty" part="empty">${getViewerText(host, 'documentViewerEmpty', 'No document is open.')}</div>`
        : nothing
    }
    ${state === 'loading' ? renderLoadingOverlay(host) : nothing}
    ${state === 'password' ? host.renderFeature('password') : nothing}
    ${state === 'error' ? renderErrorState(host) : nothing}
    ${host.renderFeature('fileDrop')}
    <span class="visually-hidden" role="status" aria-live="polite"
      >${getViewerText(host, `documentViewerState_${state}`, state)}</span
    >
  </div>`;

}

/**
 * Renders the error overlay. Its chunk may never arrive (the failed load is
 * often a network failure), so the message and Retry stand in until it does.
 */
function renderErrorState(host: DocumentViewerHost): unknown {
  const view = host.renderFeature('fallback');
  if (view !== nothing || !host.lastError) return view;
  return html`<div class="overlay error" part="error" role="alert">
    <p>${formatErrorMessage(host, host.lastError)}</p>
    <button
      type="button"
      data-action="retry"
      @click=${() => void host.reload().catch(() => undefined)}
    >
      ${getViewerText(host, 'documentViewerRetry', 'Retry')}
    </button>
  </div>`;
}

/** Executes formatAcceptAttribute for WarDocumentViewer. */
export function formatAcceptAttribute(host: DocumentViewerHost): string {
  return host.acceptedTypes
    .map((entry) => {
      if (entry.includes('/') || entry.startsWith('.')) return entry;
      const format = formatFromHint(entry);
      return format ? (EXTENSION_ACCEPT[format] ?? '') : '';
    })
    .filter(Boolean)
    .join(',');

}
