/** Opens the document of `src` through the engine, and lets it go. */
import { loadFeature } from '../../base/features.js';
import type { PdfViewerBase } from './pdf-viewer-base.js';
import type {
  WarPdfViewerDocument,
  WarPdfViewerErrorKind,
  WarPdfViewerInput,
  WarPdfViewerSource,
} from './pdf-viewer-types.js';

interface LoadLink {
  abort?: AbortController | undefined;
  src?: WarPdfViewerInput;
  engine?: unknown;
}

const links = new WeakMap<PdfViewerBase, LoadLink>();

/** The load bookkeeping of one viewer. */
function getLink(host: PdfViewerBase): LoadLink {
  let link = links.get(host);
  if (!link) links.set(host, (link = {}));
  return link;
}

/** Turns `src` into what the engine opens; bytes are copied, engines keep them. */
export async function getSource(
  src: NonNullable<WarPdfViewerInput>,
): Promise<WarPdfViewerSource> {
  if (typeof src === 'string') return { url: src };
  if (src instanceof Uint8Array) return { data: src.slice() };
  if (src instanceof ArrayBuffer) return { data: new Uint8Array(src.slice(0)) };
  return { data: new Uint8Array(await src.arrayBuffer()) };
}

/** Cancels the load in progress and destroys the open document. */
export function closeDocument(host: PdfViewerBase): void {
  const link = getLink(host);
  link.abort?.abort();
  link.abort = undefined;
  link.src = undefined;
  link.engine = undefined;
  host.handle?.destroy();
  host.handle = null;
  host.totalPages = 0;
}

/** True when `src` or `engine` differ from what is open or opening. */
export function isStale(host: PdfViewerBase): boolean {
  const link = getLink(host);
  return link.src !== (host.src || undefined) || link.engine !== host.engine;
}

/** Shows the error state and tells the page. */
function handleLoadError(
  host: PdfViewerBase,
  kind: WarPdfViewerErrorKind,
  cause?: unknown,
): void {
  host.errorKind = kind;
  host.status = 'error';
  const message =
    kind === 'no-engine'
      ? host.getText('pdfViewerNoEngine')
      : String((cause as Error | undefined)?.message ?? cause);
  host.send('error', { kind, message });
}

/** True, and the prompt is shown, when the engine asks for a password. */
function handlePassword(host: PdfViewerBase, error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code;
  if (code !== 'password-required' && code !== 'password-incorrect')
    return false;
  host.isPasswordWrong = code === 'password-incorrect';
  host.status = 'password';
  host.send('password-required', { incorrect: host.isPasswordWrong });
  return true;
}

/** Opens `src` again from the start; also the Retry button. */
export async function openDocument(host: PdfViewerBase): Promise<void> {
  closeDocument(host);
  const { src, engine } = host;
  if (!src) return void (host.status = 'idle');
  const link = getLink(host);
  link.src = src;
  link.engine = engine;
  if (!engine) return handleLoadError(host, 'no-engine');
  const abort = (link.abort = new AbortController());
  host.status = 'loading';
  host.progress = 0;
  try {
    const source = await getSource(src);
    if (abort.signal.aborted) return;
    const document = await engine.open(source, {
      ...(host.password ? { password: host.password } : {}),
      signal: abort.signal,
      onProgress: (loaded, total) => {
        if (!abort.signal.aborted && total > 0)
          host.progress = Math.min(1, loaded / total);
      },
    });
    if (abort.signal.aborted) return document.destroy();
    await openPages(host, document, abort.signal);
  } catch (error) {
    if (abort.signal.aborted || handlePassword(host, error)) return;
    handleLoadError(host, 'load', error);
  }
}

/** Keeps the opened document and downloads the code that shows it. */
async function openPages(
  host: PdfViewerBase,
  document: WarPdfViewerDocument,
  signal: AbortSignal,
): Promise<void> {
  host.handle = document;
  host.totalPages = document.pageCount;
  const pages = await loadFeature(host, 'pages');
  if (signal.aborted) return;
  if (!pages) return handleLoadError(host, 'load', 'chunk');
  host.page = Math.min(
    Math.max(1, Math.trunc(host.page) || 1),
    host.totalPages,
  );
  host.status = 'ready';
  host.announceText('pdfViewerLoaded', { total: host.totalPages });
  host.send('load', { pageCount: host.totalPages });
}
