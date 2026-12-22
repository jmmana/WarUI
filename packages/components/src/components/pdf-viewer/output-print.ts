/** Prints every page as an image from a hidden frame: no script of the file runs. */
import type { PdfViewerBase } from './pdf-viewer-base.js';
import type { WarPdfViewerDocument } from './pdf-viewer-types.js';

/** 150 dots per inch. */
const SCALE = 150 / 72;

interface PrintJob {
  abort: AbortController;
  frame?: HTMLIFrameElement;
  urls: string[];
}

const jobs = new WeakMap<PdfViewerBase, PrintJob>();

/** Stops the job and removes what it made. */
export function handlePrintCancel(host: PdfViewerBase): void {
  const job = jobs.get(host);
  host.printing = null;
  if (!job) return;
  jobs.delete(host);
  job.abort.abort();
  job.frame?.remove();
  for (const url of job.urls) URL.revokeObjectURL(url);
}

/** One page as an image address. */
async function renderPrintPage(
  document: WarPdfViewerDocument,
  number: number,
  signal: AbortSignal,
): Promise<{ url: string; width: number; height: number }> {
  const page = await document.getPage(number);
  const canvas = globalThis.document.createElement('canvas');
  await page.render(canvas, { scale: SCALE, signal });
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done));
  canvas.width = canvas.height = 0;
  if (!blob) throw new Error('The page could not be drawn for printing.');
  return {
    url: URL.createObjectURL(blob),
    width: page.width,
    height: page.height,
  };
}

/** A hidden frame whose sheets have the size of the first page. */
function createFrame(width: number, height: number): HTMLIFrameElement {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.dataset['warPrint'] = '';
  Object.assign(frame.style, {
    position: 'fixed',
    width: '0',
    height: '0',
    border: '0',
  });
  document.body.append(frame);
  const view = frame.contentWindow as (Window & typeof globalThis) | null;
  if (view?.CSSStyleSheet && view.document.adoptedStyleSheets) {
    const sheet = new view.CSSStyleSheet();
    sheet.replaceSync(
      `@page{size:${width}pt ${height}pt;margin:0}` +
        `body{margin:0}img{display:block;width:100%;height:100vh;` +
        `object-fit:contain;break-after:page}`,
    );
    view.document.adoptedStyleSheets = [sheet];
  }
  return frame;
}

/** Puts the images in the frame and opens the dialog. */
async function openDialog(
  job: PrintJob,
  width: number,
  height: number,
): Promise<void> {
  const frame = (job.frame = createFrame(width, height));
  const target = frame.contentWindow!.document;
  const images = job.urls.map((url) => {
    const image = target.createElement('img');
    image.src = url;
    image.alt = '';
    target.body.append(image);
    return image;
  });
  await Promise.all(images.map((image) => image.decode?.().catch(() => {})));
  if (job.abort.signal.aborted) return;
  frame.contentWindow!.focus();
  frame.contentWindow!.print();
}

/** Draws every page into a hidden frame and prints it. */
export async function handlePrint(host: PdfViewerBase): Promise<void> {
  const document = host.handle;
  if (host.disablePrint || !document || host.printing) return;
  handlePrintCancel(host);
  const job: PrintJob = { abort: new AbortController(), urls: [] };
  jobs.set(host, job);
  const total = document.pageCount;
  const { signal } = job.abort;
  host.printing = { done: 0, total };
  try {
    let first: { width: number; height: number } | undefined;
    for (let number = 1; number <= total; number++) {
      const page = await renderPrintPage(document, number, signal);
      if (signal.aborted) return URL.revokeObjectURL(page.url);
      job.urls.push(page.url);
      first ??= page;
      host.printing = { done: number, total };
    }
    await openDialog(job, first!.width, first!.height);
    // The frame stays until the next job: some browsers print after returning.
    host.printing = null;
  } catch {
    if (signal.aborted) return;
    handlePrintCancel(host);
    host.announceText('pdfViewerPrintError');
  }
}
