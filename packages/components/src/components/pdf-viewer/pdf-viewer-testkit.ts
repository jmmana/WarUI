/** A fake PDF engine for tests. Not exported by the package. */
import { vi } from 'vitest';
import type {
  WarPdfViewerDocument,
  WarPdfViewerEngine,
  WarPdfViewerPage,
} from './pdf-viewer-types.js';
import { WarPdfViewer } from './war-pdf-viewer.js';

export interface FakeOptions {
  pages?: number;
  password?: string;
  fail?: boolean;
  brokenPage?: number;
}

/* eslint-disable @typescript-eslint/require-await -- the engine contract is asynchronous. */
/** Page `n` holds a title line and a line with a link next to it. */
export function createFakePage(number: number): WarPdfViewerPage {
  return {
    width: 600,
    height: 800,
    render: vi.fn(async (canvas: HTMLCanvasElement) => {
      canvas.width = 600;
      canvas.height = 800;
    }),
    getText: async () => [
      { text: `Page ${number} Café`, x: 50, y: 50, width: 200, height: 20 },
      {
        text: 'continued line',
        x: 50,
        y: 80,
        width: 150,
        height: 20,
        endsLine: true,
      },
      { text: 'the end', x: 50, y: 110, width: 80, height: 20 },
    ],
    getLinks: async () => [
      { x: 0, y: 0, width: 10, height: 10, url: 'https://example.com/' },
      { x: 0, y: 20, width: 10, height: 10, url: 'javascript:alert(1)' },
      { x: 0, y: 40, width: 10, height: 10, page: 3 },
    ],
  };
}

/** An engine with fake pages, outline and links. */
export function createFakeEngine(options: FakeOptions = {}): {
  engine: { open: ReturnType<typeof vi.fn<WarPdfViewerEngine['open']>> };
  getPage: ReturnType<typeof vi.fn<WarPdfViewerDocument['getPage']>>;
  destroy: ReturnType<typeof vi.fn<WarPdfViewerDocument['destroy']>>;
} {
  const count = options.pages ?? 5;
  const destroy = vi.fn<WarPdfViewerDocument['destroy']>();
  const getPage = vi.fn<WarPdfViewerDocument['getPage']>(async (number) => {
    if (number === options.brokenPage) throw new Error('broken');
    return createFakePage(number);
  });
  const document: WarPdfViewerDocument = {
    pageCount: count,
    getPage,
    getOutline: async () => [
      { title: 'First', page: 1, items: [{ title: 'Third', page: 3 }] },
      { title: 'Bad link', url: 'javascript:alert(1)' },
      { title: 'Site', url: 'https://example.com/' },
    ],
    getData: async () => new Uint8Array([37, 80, 68, 70]),
    destroy,
  };
  const open = vi.fn<WarPdfViewerEngine['open']>(async (_source, context) => {
    if (options.fail) throw new Error('not a PDF');
    if (options.password && context.password !== options.password)
      throw Object.assign(new Error('password'), {
        code: context.password ? 'password-incorrect' : 'password-required',
      });
    return document;
  });
  return { engine: { open }, getPage, destroy };
}

/** The shadow root of a viewer. */
export function getShadow(viewer: WarPdfViewer): ShadowRoot {
  return viewer.shadowRoot!;
}

/** The first element of a viewer that matches. */
export function getPart<T extends Element = HTMLElement>(
  viewer: WarPdfViewer,
  selector: string,
): T {
  return getShadow(viewer).querySelector<T>(selector)!;
}

/** Waits until the viewer is ready, its toolbar there and a page drawn. */
export async function getDrawnViewer(viewer: WarPdfViewer): Promise<void> {
  await vi.waitFor(
    () => {
      if (!getPart(viewer, '.page .text')) throw new Error('not drawn');
      if (!getPart(viewer, '[role=toolbar]')) throw new Error('no toolbar');
    },
    { timeout: 5000 },
  );
  await viewer.updateComplete;
}

/** Adds a viewer with these properties to the page. */
export async function createViewer(
  properties: Partial<WarPdfViewer> = {},
): Promise<WarPdfViewer> {
  const viewer = document.createElement('war-pdf-viewer');
  Object.assign(viewer, properties);
  document.body.append(viewer);
  await viewer.updateComplete;
  return viewer;
}
