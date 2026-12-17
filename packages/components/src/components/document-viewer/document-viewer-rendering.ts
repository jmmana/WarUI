import { handleFilePick, handleDragEnter, handleDragOver, handleDragLeave, handleFileDrop } from './document-viewer-files.js';
import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { createBuiltInDecoders } from './viewer-decoders.js';
import {
  createConverterDecoder,
  WarDocumentViewerWorkerPool,
  type WorkerLike,
} from './viewer-extend.js';
import {
  checkPolicy,
  decideFormat,
  WarDocumentViewerDiagnostics,
  WarDocumentViewerRegistry,
  runDecoderConformance,
  withDecodeTimeout,
  type WarDocumentViewerConformanceResult,
} from './viewer-formats.js';
import {
  detectFormat,
  formatFromHint,
  isAccepted,
  makeInfo,
} from './viewer-format.js';
import {
  isAbort,
  loadBytes,
  type ChunkState,
  type LoaderOptions,
} from './viewer-loader.js';
import { viewerStyles } from './viewer-styles.js';
import {
  WarDocumentViewerError,
  type WarDocumentViewerAuthChallenge,
  type WarDocumentViewerCapabilities,
  type WarDocumentViewerConverter,
  type WarDocumentViewerDecoderLoader,
  type WarDocumentViewerDetection,
  type WarDocumentViewerDiagnosticEntry,
  type WarDocumentViewerDiagnosticsOptions,
  type WarDocumentViewerDocumentHandle,
  type WarDocumentViewerFallback,
  type WarDocumentViewerImageOptions,
  type WarDocumentViewerMarkdownOptions,
  type WarDocumentViewerPolicy,
  type WarDocumentViewerSvgOptions,
  type WarDocumentViewerTextOptions,
  type WarDocumentViewerWorkerOptions,
  type WarDocumentViewerDecoder,
  type WarDocumentViewerErrorCode,
  type WarDocumentViewerFetch,
  type WarDocumentViewerInfo,
  type WarDocumentViewerLoadState,
  type WarDocumentViewerPasswordProvider,
  type WarDocumentViewerProgress,
  type WarDocumentViewerRetry,
  type WarDocumentViewerSource,
  type WarDocumentViewerSourceEncoding,
  type WarDocumentViewerTemplateContext,
} from './viewer-types.js';
import {
  DEFAULT_MAX_CANVAS_DIMENSION,
  DEFAULT_MAX_CANVAS_PIXELS,
} from './viewer-render-math.js';
import {
  isLayerName,
  LAYER_ORDER,
  WarDocumentViewerRenderer,
} from './viewer-render.js';
import type {
  WarDocumentViewerLayerName,
  WarDocumentViewerLayers,
  WarDocumentViewerTiling,
  WarDocumentViewerProgressive,
  WarDocumentViewerRenderDiagnostics,
} from './viewer-render-types.js';
import { defineFeatures } from '../../base/features.js';

/** Alias so generated wrappers can import the bare Lit type by a prefixed name. */
import type { WarDocumentViewer } from './war-document-viewer.js';
import { type DocumentViewerHost } from './document-viewer-host.js';
import { getDocumentViewerInternals } from './document-viewer-internals.js';
import { DEFAULT_MESSAGES, EXTENSION_ACCEPT, type WarDocumentViewerTemplateResult } from './document-viewer-constants.js';
import { cancelLoad } from './document-viewer-controls.js';

/** Executes formatErrorMessage for WarDocumentViewer. */
export function formatErrorMessage(host: DocumentViewerHost, error: WarDocumentViewerError): string {
  return host.errorMessages?.[error.code] ?? DEFAULT_MESSAGES[error.code];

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
  const text = p.percent !== null ? `${p.percent}%` : `${p.loaded} bytes`;
  return host.progressStyle === 'text'
    ? html`<span class="progress-text">${text}</span>`
    : html`<progress
          class="progress-bar"
          max="100"
          aria-label="Loading progress"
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
    <span>Loading document</span>${renderLoadProgress(host)}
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
        >${info ? info.fileName || 'Untitled' : ''}</span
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
              Cancel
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
        ? html`<div class="empty" part="empty">No document is open.</div>`
        : nothing
    }
    ${state === 'loading' ? renderLoadingOverlay(host) : nothing}
    ${state === 'password' ? host.renderFeature('password') : nothing}
    ${state === 'error' ? host.renderFeature('fallback') : nothing}
    ${host.renderFeature('fileDrop')}
    <span class="visually-hidden" role="status" aria-live="polite"
      >${state}</span
    >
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
