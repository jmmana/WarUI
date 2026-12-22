import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createFakeEngine,
  createViewer,
  getDrawnViewer,
} from './pdf-viewer-testkit.js';
import { getDownloadName } from './output-download.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('war-pdf-viewer download and print', () => {
  it('names the file from fileName or the address', async () => {
    const viewer = await createViewer();
    viewer.src = '/files/report.pdf?token=1';
    expect(getDownloadName(viewer)).toBe('report.pdf');
    viewer.fileName = 'invoice';
    expect(getDownloadName(viewer)).toBe('invoice.pdf');
  });

  it('downloads the bytes of the document', async () => {
    const clicked = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});
    const createUrl = vi.fn(() => 'blob:x');
    URL.createObjectURL = createUrl;
    const viewer = await createViewer({
      engine: createFakeEngine().engine,
      src: 'a.pdf',
    });
    await getDrawnViewer(viewer);
    await viewer.download();
    expect(createUrl).toHaveBeenCalled();
    expect(clicked).toHaveBeenCalled();
  });

  it('draws every page, then opens the print dialog', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:page');
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done) =>
      done(new Blob(['x'])),
    );
    // happy-dom loads no frames: give them a window of their own.
    const print = vi.fn();
    const target = document.implementation.createHTMLDocument();
    vi.spyOn(
      HTMLIFrameElement.prototype,
      'contentWindow',
      'get',
    ).mockReturnValue({
      document: target,
      print,
      focus: () => {},
    } as unknown as Window);
    const viewer = await createViewer({
      engine: createFakeEngine({ pages: 3 }).engine,
      src: 'a.pdf',
    });
    await getDrawnViewer(viewer);
    await viewer.print();
    expect(document.querySelector('iframe[data-war-print]')).not.toBeNull();
    expect(target.querySelectorAll('img')).toHaveLength(3);
    expect(print).toHaveBeenCalledOnce();
  });
});
