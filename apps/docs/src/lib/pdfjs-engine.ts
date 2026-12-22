/**
 * A `war-pdf-viewer` engine for pdf.js (`npm i pdfjs-dist`). Copy this file
 * into your application; WarUI does not ship or import pdf.js.
 *
 *   import * as pdfjs from 'pdfjs-dist';
 *   import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
 *   pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;
 *   viewer.engine = createPdfjsEngine(pdfjs);
 */
import type {
  WarPdfViewerDocument,
  WarPdfViewerEngine,
  WarPdfViewerLink,
  WarPdfViewerOutlineItem,
  WarPdfViewerPage,
  WarPdfViewerTextRun,
} from '@warlockcode/warui/components/pdf-viewer/war-pdf-viewer';
import type * as PdfJs from 'pdfjs-dist';

type Doc = PdfJs.PDFDocumentProxy;
type Page = PdfJs.PDFPageProxy;
type OutlineNode = Awaited<ReturnType<Doc['getOutline']>>[number];

/** Options for untrusted files: no evaluated code and no XFA forms. */
const SAFE = { isEvalSupported: false, enableXfa: false };

/** Page number (from 1) of a destination, or undefined. */
async function getDestinationPage(
  doc: Doc,
  dest: unknown,
): Promise<number | undefined> {
  try {
    const found =
      typeof dest === 'string' ? await doc.getDestination(dest) : dest;
    const target = Array.isArray(found) ? found[0] : undefined;
    if (typeof target === 'number') return target + 1;
    return target ? (await doc.getPageIndex(target)) + 1 : undefined;
  } catch {
    return undefined;
  }
}

async function toOutline(
  doc: Doc,
  nodes: readonly OutlineNode[],
): Promise<WarPdfViewerOutlineItem[]> {
  return Promise.all(
    nodes.map(async (node) => {
      const page = await getDestinationPage(doc, node.dest);
      const items = await toOutline(doc, node.items as OutlineNode[]);
      return {
        title: node.title,
        items,
        ...(page ? { page } : {}),
        ...(node.url ? { url: node.url } : {}),
      };
    }),
  );
}

async function getRuns(
  pdfjs: typeof PdfJs,
  page: Page,
): Promise<WarPdfViewerTextRun[]> {
  const viewport = page.getViewport({ scale: 1 });
  const { items } = await page.getTextContent();
  return items.flatMap((item) => {
    if (!('str' in item)) return [];
    const [a, b, c, d, e, f] = pdfjs.Util.transform(
      viewport.transform,
      item.transform,
    ) as number[];
    const angle = Math.atan2(b!, a!);
    const height = Math.hypot(c!, d!);
    // The baseline is below the top of the box by about 80 % of its height.
    const rise = height * 0.8;
    return [
      {
        text: item.str,
        x: e! + rise * Math.sin(angle),
        y: f! - rise * Math.cos(angle),
        width: item.width,
        height,
        angle: (angle * 180) / Math.PI,
        endsLine: item.hasEOL,
      },
    ];
  });
}

async function getLinks(doc: Doc, page: Page): Promise<WarPdfViewerLink[]> {
  const viewport = page.getViewport({ scale: 1 });
  const notes = await page.getAnnotations();
  const links = notes.filter((note) => note.subtype === 'Link');
  return Promise.all(
    links.map(async (note) => {
      const [left, bottom, right, top] = note.rect as number[];
      const [x1, y1] = viewport.convertToViewportPoint(left!, bottom!);
      const [x2, y2] = viewport.convertToViewportPoint(right!, top!);
      const target = await getDestinationPage(doc, note.dest);
      return {
        x: Math.min(x1!, x2!),
        y: Math.min(y1!, y2!),
        width: Math.abs(x2! - x1!),
        height: Math.abs(y2! - y1!),
        ...(note.url ? { url: note.url as string } : {}),
        ...(target ? { page: target } : {}),
      };
    }),
  );
}

async function toPage(
  pdfjs: typeof PdfJs,
  doc: Doc,
  number: number,
): Promise<WarPdfViewerPage> {
  const page = await doc.getPage(number);
  const { width, height } = page.getViewport({ scale: 1 });
  return {
    width,
    height,
    async render(canvas, { scale, signal }) {
      const viewport = page.getViewport({ scale });
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const task = page.render({ canvas, viewport });
      const stop = () => task.cancel();
      signal.addEventListener('abort', stop, { once: true });
      try {
        await task.promise;
      } finally {
        signal.removeEventListener('abort', stop);
      }
    },
    getText: () => getRuns(pdfjs, page),
    getLinks: () => getLinks(doc, page),
  };
}

/** pdf.js reports a missing or wrong password with this exception. */
function toViewerError(error: unknown): unknown {
  const failure = error as { name?: string; code?: number };
  if (failure?.name !== 'PasswordException') return error;
  const code = failure.code === 2 ? 'password-incorrect' : 'password-required';
  return Object.assign(new Error(code), { code });
}

export function createPdfjsEngine(pdfjs: typeof PdfJs): WarPdfViewerEngine {
  return {
    async open(source, { password, signal, onProgress }) {
      const task = pdfjs.getDocument({
        ...SAFE,
        ...source,
        ...(password ? { password } : {}),
      });
      task.onProgress = ({ loaded, total }) => onProgress(loaded, total);
      const stop = () => void task.destroy();
      signal.addEventListener('abort', stop, { once: true });
      const doc = await task.promise.catch((error: unknown) => {
        throw toViewerError(error);
      });
      return {
        pageCount: doc.numPages,
        getPage: (number) => toPage(pdfjs, doc, number),
        getOutline: async () =>
          toOutline(doc, (await doc.getOutline()) ?? []),
        getData: () => doc.getData(),
        destroy: () => void task.destroy(),
      } satisfies WarPdfViewerDocument;
    },
  };
}
