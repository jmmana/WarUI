/** Public types of the document viewer. Every name starts with WarDocumentViewer. */

/** Why a load failed. */
export type WarDocumentViewerErrorCode =
  | 'http'
  | 'network'
  | 'cors'
  | 'timeout'
  | 'format'
  | 'corrupt'
  | 'unsupported-type'
  | 'too-large'
  | 'password'
  | 'source'
  | 'decoder';

/** Which phase of a load a state belongs to. */
export type WarDocumentViewerLoadState =
  'idle' | 'loading' | 'password' | 'loaded' | 'error';

/** How the bytes of a document arrived. */
export type WarDocumentViewerLoadMode = 'full' | 'range' | 'memory' | 'stream';

/** Everything the viewer accepts as a document source. */
export type WarDocumentViewerSource =
  | string
  | ArrayBuffer
  | Uint8Array
  | Blob
  | ReadableStream<Uint8Array>
  | null
  | undefined;

/** How a string source is interpreted. */
export type WarDocumentViewerSourceEncoding =
  'auto' | 'url' | 'base64' | 'data-uri' | 'base64url';

/** Typed failure of a load. */
export class WarDocumentViewerError extends Error {
  readonly code: WarDocumentViewerErrorCode;
  readonly status: number | undefined;
  readonly subtype: string | undefined;
  override readonly cause: unknown;
  constructor(
    code: WarDocumentViewerErrorCode,
    message: string,
    extra: { status?: number; subtype?: string; cause?: unknown } = {},
  ) {
    super(message);
    this.name = 'WarDocumentViewerError';
    this.code = code;
    this.status = extra.status;
    this.subtype = extra.subtype;
    this.cause = extra.cause;
  }
}

/** Facts about the open document. */
export interface WarDocumentViewerInfo {
  format: string;
  mimeType: string;
  fileName: string;
  fileSize: number;
  pageCount: number;
  loadMode: WarDocumentViewerLoadMode;
  encrypted: boolean;
}

/** Download progress; total is null when the length is unknown. */
export interface WarDocumentViewerProgress {
  loaded: number;
  total: number | null;
  percent: number | null;
}

/** A fetch implementation the viewer can call. */
export type WarDocumentViewerFetch = (
  url: string,
  init: RequestInit,
) => Promise<Response>;

/** Automatic retry policy. */
export interface WarDocumentViewerRetry {
  attempts?: number;
  baseDelay?: number;
  maxDelay?: number;
  retryOn?: readonly number[] | ((error: WarDocumentViewerError) => boolean);
}

/** Result of an auth challenge: a bearer token or headers to merge. */
export type WarDocumentViewerAuthResult = string | Record<string, string>;

/** Called on 401/403 so the host can refresh credentials. */
export type WarDocumentViewerAuthChallenge = (info: {
  status: number;
  url: string;
}) => Promise<WarDocumentViewerAuthResult>;

/** Why the password is being requested. */
export interface WarDocumentViewerPasswordRequest {
  attempt: number;
  reason: 'need' | 'incorrect';
}

/** Supplies a password without showing the built-in prompt. */
export type WarDocumentViewerPasswordProvider = (
  request: WarDocumentViewerPasswordRequest,
) => Promise<string>;

/** Context handed to the loading and error templates. */
export interface WarDocumentViewerTemplateContext {
  state: WarDocumentViewerLoadState;
  progress: WarDocumentViewerProgress;
  error: WarDocumentViewerError | null;
}

/** Streaming reader over a source; used by decoders that fetch lazily. */
export interface WarDocumentViewerBytes {
  bytes: Uint8Array;
  info: WarDocumentViewerInfo;
}

/** What a decoder returns for an opened document. */
export interface WarDocumentViewerDecoded {
  pageCount: number;
  /** Paints page one (or all pages) into the host. */
  render(host: HTMLElement): void;
  dispose?(): void;
}

/** A pluggable format decoder. */
export interface WarDocumentViewerDecoder {
  name: string;
  formats: readonly string[];
  decode(
    input: WarDocumentViewerBytes,
    options: { password?: string },
  ): Promise<WarDocumentViewerDecoded>;
  /** Optional: paint a preview from the first bytes while loading continues. */
  decodeFirstPage?(
    prefix: Uint8Array,
    host: HTMLElement,
    info: WarDocumentViewerInfo,
  ): boolean;
}

/** Memory estimate in bytes. */
export interface WarDocumentViewerMemoryUsage {
  documentBytes: number;
  total: number;
}
