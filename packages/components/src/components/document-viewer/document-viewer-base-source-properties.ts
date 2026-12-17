import { DocumentViewerBaseLifecycle } from './document-viewer-base-lifecycle.js';
import { type PropertyDeclarations } from 'lit';
import { type WarDocumentViewerAuthChallenge, type WarDocumentViewerErrorCode, type WarDocumentViewerFetch, type WarDocumentViewerProgress, type WarDocumentViewerRetry, type WarDocumentViewerSource, type WarDocumentViewerSourceEncoding, type WarDocumentViewerTemplateContext } from './viewer-types.js';
import type { WarDocumentViewerTemplateResult } from './document-viewer-constants.js';
import { message } from './document-viewer-rendering.js';

/** Propiedades reactivas de fuente, transporte HTTP, reintentos, rangos y tamaño de `WarDocumentViewer`. */
export class DocumentViewerBaseSourceProperties extends DocumentViewerBaseLifecycle {
  static override properties: PropertyDeclarations = {
    source: { attribute: false },
    sourceEncoding: { attribute: 'source-encoding' },
    transferBuffer: { type: Boolean, attribute: 'transfer-buffer' },
    formatHint: { attribute: 'format-hint' },
    acceptedTypes: {
      attribute: 'accepted-types',
      converter: {
        fromAttribute: (v: string | null): string[] =>
          v
            ? v
                .split(',')
                .map((x) => x.trim())
                .filter(Boolean)
            : [],
        toAttribute: (v: string[]): string => v.join(','),
      },
    },
    maxFileSize: { type: Number, attribute: 'max-file-size' },
    showOpenButton: { type: Boolean, attribute: 'show-open-button' },
    allowDrop: { type: Boolean, attribute: 'allow-drop' },
    showCancelButton: { type: Boolean, attribute: 'show-cancel-button' },
    showLoadingIndicator: {
      type: Boolean,
      attribute: 'show-loading-indicator',
    },
    progressStyle: { attribute: 'progress-style' },
    keepPreviousOnCancel: {
      type: Boolean,
      attribute: 'keep-previous-on-cancel',
    },
    loadingTemplate: { attribute: false },
    progressTemplate: { attribute: false },
    errorTemplate: { attribute: false },
    dropOverlayTemplate: { attribute: false },
    passwordPromptTemplate: { attribute: false },
    errorMessages: { attribute: false },
    requestHeaders: { attribute: false },
    withCredentials: { attribute: 'with-credentials' },
    requestMode: { attribute: 'request-mode' },
    referrerPolicy: { attribute: 'referrer-policy' },
    fetchFn: { attribute: false },
    onAuthChallenge: { attribute: false },
    retry: { attribute: false },
  };

  /** What to open: a URL, base64 text, bytes, a Blob or File, or a stream. */
  declare source: WarDocumentViewerSource;

  /** How a string source is read: auto-detected, base64, base64url or a data URI. */
  declare sourceEncoding: WarDocumentViewerSourceEncoding;

  /** Detach the caller's ArrayBuffer after copying it, so memory is not held twice. */
  declare transferBuffer: boolean;

  /** Forces the format instead of detecting it (a format name, MIME type or extension). */
  declare formatHint: string;

  /** Formats, MIME types or extensions that may be opened; empty accepts all. */
  declare acceptedTypes: string[];

  /** Largest file in bytes; 0 means no limit. */
  declare maxFileSize: number;

  /** Shows the Open button. */
  declare showOpenButton: boolean;

  /** Lets users drop a file onto the viewer. */
  declare allowDrop: boolean;

  /** Shows a Cancel button while loading. */
  declare showCancelButton: boolean;

  /** Shows the built-in loading indicator. */
  declare showLoadingIndicator: boolean;

  /** How the built-in progress looks: a bar or plain text. */
  declare progressStyle: 'bar' | 'text';

  /** After a cancel, restore the document that was open before. */
  declare keepPreviousOnCancel: boolean;

  /** Replaces the whole loading indicator. */
  declare loadingTemplate:
    | ((
        context: WarDocumentViewerTemplateContext,
      ) => WarDocumentViewerTemplateResult)
    | null;

  /** Replaces the progress display inside the loading indicator. */
  declare progressTemplate:
    | ((progress: WarDocumentViewerProgress) => WarDocumentViewerTemplateResult)
    | null;

  /** Replaces the error panel. */
  declare errorTemplate:
    | ((
        context: WarDocumentViewerTemplateContext,
      ) => WarDocumentViewerTemplateResult)
    | null;

  /** Replaces the drag-and-drop overlay. */
  declare dropOverlayTemplate: (() => WarDocumentViewerTemplateResult) | null;

  /** Replaces the password dialog. */
  declare passwordPromptTemplate:
    | ((request: {
        attempt: number;
        reason: 'need' | 'incorrect';
        submit: (password: string) => void;
        cancel: () => void;
      }) => WarDocumentViewerTemplateResult)
    | null;

  /** Overrides the message shown for an error code. */
  declare errorMessages: Partial<Record<WarDocumentViewerErrorCode, string>>;

  /** Headers sent with every request. */
  declare requestHeaders: Record<string, string>;

  /** Credentials policy of requests: omit, same-origin or include. */
  declare withCredentials: 'omit' | 'same-origin' | 'include';

  /** Fetch mode: cors, same-origin, no-cors or navigate; empty uses the default. */
  declare requestMode: RequestMode | '';

  /** Referrer policy of requests; empty uses the default. */
  declare referrerPolicy: ReferrerPolicy | '';

  /** Replaces fetch for URL sources. */
  declare fetchFn: WarDocumentViewerFetch | null;

  /** Called once on 401 or 403 so the host can refresh a token. */
  declare onAuthChallenge: WarDocumentViewerAuthChallenge | null;

  /** Retry policy; attempts default to 0. */
  declare retry: WarDocumentViewerRetry;

  constructor() {
    super();
    this.source = null;
    this.sourceEncoding = 'auto';
    this.transferBuffer = false;
    this.formatHint = '';
    this.acceptedTypes = [];
    this.maxFileSize = 0;
    this.showOpenButton = false;
    this.allowDrop = false;
    this.showCancelButton = false;
    this.showLoadingIndicator = true;
    this.progressStyle = 'bar';
    this.keepPreviousOnCancel = false;
    this.loadingTemplate = null;
    this.progressTemplate = null;
    this.errorTemplate = null;
    this.dropOverlayTemplate = null;
    this.passwordPromptTemplate = null;
    this.errorMessages = {};
    this.requestHeaders = {};
    this.withCredentials = 'same-origin';
    this.requestMode = '';
    this.referrerPolicy = '';
    this.fetchFn = null;
    this.onAuthChallenge = null;
    this.retry = { attempts: 0, baseDelay: 500, maxDelay: 8000 };
  }
}
