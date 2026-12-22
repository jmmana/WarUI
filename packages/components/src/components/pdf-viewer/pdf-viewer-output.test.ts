import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createFakeEngine,
  createViewer,
  waitForPages,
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
    URL.createObjectURL = vi.fn(() => 'blob:x');
    const viewer = await createViewer({
      engine: createFakeEngine().engine,
      src: 'a.pdf',
    });
    await waitForPages(viewer);
    await viewer.download();
    expect(URL.createObjectURL).toHaveBeenCalled();
    expect(clicked).toHaveBeenCalled();
  });

  it('draws every page, then opens the print dialog', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:page');
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(
      (done) => done(new Blob(['x'])),
    );
    const print = vi.fn();
    const append = document.body.append.bind(document.body);
    vi.spyOn(document.body, 'append').mockImplementation((...nodes) => {
      append(...nodes);
      for (const node of nodes)
        if (node instanceof HTMLIFrameElement)
          Object.assign(node.contentWindow!, { print, focus: () => {} });
    });
    const viewer = await createViewer({
      engine: createFakeEngine({ pages: 3 }).engine,
      src: 'a.pdf',
    });
    await waitForPages(viewer);
    await viewer.print();
    const frame = document.querySelector('iframe[data-war-print]');
    expect(
      (frame as HTMLIFrameElement).contentWindow!.document.querySelectorAll('img'),
    ).toHaveLength(3);
    expect(print).toHaveBeenCalledOnce();
  });
});
