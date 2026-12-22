import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createFakeEngine,
  createViewer,
  getPart,
  getShadow,
  waitForPages,
} from './pdf-viewer-testkit.js';
import type { WarPdfViewer } from './war-pdf-viewer.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

async function open(
  options: Parameters<typeof createFakeEngine>[0] = {},
  properties: Partial<WarPdfViewer> = {},
) {
  const fake = createFakeEngine(options);
  const viewer = await createViewer({
    engine: fake.engine,
    src: 'https://example.com/files/report.pdf',
    ...properties,
  });
  await waitForPages(viewer);
  return { viewer, ...fake };
}

const click = async (viewer: WarPdfViewer, selector: string) => {
  getPart(viewer, selector).click();
  await viewer.updateComplete;
};

const press = (target: Element, key: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );

describe('war-pdf-viewer loading', () => {
  it('shows an empty state without src', async () => {
    const viewer = await createViewer();
    expect(getShadow(viewer).textContent).toContain('No document');
  });

  it('explains that no engine is set', async () => {
    const error = vi.fn();
    const viewer = document.createElement('war-pdf-viewer');
    viewer.addEventListener('war-error', error);
    viewer.src = 'a.pdf';
    document.body.append(viewer);
    await viewer.updateComplete;
    await viewer.updateComplete;
    expect(getPart(viewer, '[part=error]').textContent).toContain(
      'No PDF engine',
    );
    expect(error).toHaveBeenCalledOnce();
  });

  it('opens an address and tells the page count', async () => {
    const { viewer, engine } = await open();
    expect(engine.open.mock.calls[0]![0]).toEqual({
      url: 'https://example.com/files/report.pdf',
    });
    expect(viewer.pageCount).toBe(5);
    expect(viewer.viewerState).toBe('ready');
  });

  it('copies bytes before giving them to the engine', async () => {
    const bytes = new Uint8Array([1, 2, 3]);
    const { engine } = await open({}, { src: bytes.buffer });
    const given = engine.open.mock.calls[0]![0].data!;
    expect([...given]).toEqual([1, 2, 3]);
    expect(given.buffer).not.toBe(bytes.buffer);
  });

  it('offers Retry after a failure', async () => {
    const fake = createFakeEngine({ fail: true });
    const viewer = await createViewer({ engine: fake.engine, src: 'a.pdf' });
    await vi.waitFor(() => expect(viewer.viewerState).toBe('error'));
    await viewer.updateComplete;
    await click(viewer, '[part=retry]');
    await vi.waitFor(() => expect(fake.engine.open).toHaveBeenCalledTimes(2));
  });

  it('asks for a password and opens with the right one', async () => {
    const fake = createFakeEngine({ password: 'open' });
    const viewer = await createViewer({ engine: fake.engine, src: 'a.pdf' });
    const submit = async (value: string) => {
      await vi.waitFor(() => expect(viewer.viewerState).toBe('password'));
      await viewer.updateComplete;
      getPart<HTMLInputElement>(viewer, '#password').value = value;
      getPart<HTMLFormElement>(viewer, 'form').dispatchEvent(
        new Event('submit', { cancelable: true }),
      );
    };
    await submit('wrong');
    await vi.waitFor(() =>
      expect(getShadow(viewer).textContent).toContain('Wrong password'),
    );
    await submit('open');
    await waitForPages(viewer);
    expect(viewer.viewerState).toBe('ready');
  });

  it('destroys the document when removed, not when moved', async () => {
    const { viewer, destroy } = await open();
    const box = document.body.appendChild(document.createElement('div'));
    box.append(viewer);
    await Promise.resolve();
    expect(destroy).not.toHaveBeenCalled();
    viewer.remove();
    await Promise.resolve();
    expect(destroy).toHaveBeenCalledOnce();
  });

  it('keeps values set before the element is defined', async () => {
    const tag = 'war-pdf-viewer-late';
    const early = document.createElement(tag) as WarPdfViewer;
    early.engine = createFakeEngine().engine;
    early.src = 'a.pdf';
    early.page = 3;
    early.zoom = 150;
    document.body.append(early);
    const { WarPdfViewer: Viewer } = await import('./war-pdf-viewer.js');
    customElements.define(tag, class extends Viewer {});
    await waitForPages(early);
    expect(early.page).toBe(3);
    expect(early.zoom).toBe(150);
    expect(getPart(early, '.page').dataset['page']).toBe('3');
  });
});

describe('war-pdf-viewer pages', () => {
  it('draws only the pages near the viewport', async () => {
    const height = vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get');
    height.mockReturnValue(600);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(800);
    const { viewer } = await open({ pages: 500 });
    const drawn = getShadow(viewer).querySelectorAll('.page');
    expect(drawn.length).toBeGreaterThan(0);
    expect(drawn.length).toBeLessThan(5);
  });

  it('moves with the buttons and the page box, clamped', async () => {
    const changed = vi.fn();
    const { viewer } = await open();
    viewer.addEventListener('war-page-change', changed);
    await click(viewer, '[data-name=pdfViewerNext]');
    expect(viewer.page).toBe(2);
    const input = getPart<HTMLInputElement>(viewer, '.page-input');
    input.value = '99';
    input.dispatchEvent(new Event('change'));
    await viewer.updateComplete;
    expect(viewer.page).toBe(5);
    expect(input.value).toBe('5');
    await vi.waitFor(() => expect(changed).toHaveBeenCalled());
  });

  it('zooms in steps inside the limits and reads the attribute', async () => {
    const { viewer } = await open({}, { zoom: 100, maxZoom: 125 });
    viewer.zoomIn();
    await viewer.updateComplete;
    await viewer.updateComplete;
    expect(viewer.zoom).toBe(125);
    viewer.zoomIn();
    expect(viewer.zoom).toBe(125);
    viewer.setAttribute('zoom', 'fit-page');
    expect(viewer.zoom).toBe('fit-page');
  });

  it('turns the pages by quarter turns', async () => {
    const { viewer } = await open({}, { zoom: 100 });
    viewer.rotate();
    await viewer.updateComplete;
    await viewer.updateComplete;
    expect(viewer.rotation).toBe(90);
    const page = getPart(viewer, '.page');
    expect(parseFloat(page.style.inlineSize)).toBeGreaterThan(
      parseFloat(page.style.blockSize),
    );
  });

  it('keeps only safe links', async () => {
    const { viewer } = await open();
    const anchors = [...getShadow(viewer).querySelectorAll('.links a')];
    expect(anchors.map((a) => a.getAttribute('href'))).toEqual([
      'https://example.com/',
    ]);
    expect(anchors[0]!.getAttribute('rel')).toBe('noopener noreferrer');
    await click(viewer, '.links button');
    expect(viewer.page).toBe(3);
  });

  it('shows a broken page without breaking the document', async () => {
    const fake = createFakeEngine({ brokenPage: 2 });
    const viewer = await createViewer({
      engine: fake.engine,
      src: 'a.pdf',
      page: 2,
    });
    await vi.waitFor(
      () => expect(getPart(viewer, '.failed')).not.toBeNull(),
      { timeout: 5000 },
    );
    expect(viewer.viewerState).toBe('ready');
  });
});

describe('war-pdf-viewer search', () => {
  const marks = (viewer: WarPdfViewer) =>
    [...getShadow(viewer).querySelectorAll('mark')].map((m) => m.textContent);

  it('counts matches across pages and highlights them', async () => {
    const { viewer } = await open();
    const found = await viewer.search('cafe');
    expect(found).toMatchObject({ current: 1, total: 5, busy: false });
    await vi.waitFor(() => expect(marks(viewer)).toContain('Café'));
    viewer.findNext();
    expect(viewer.page).toBe(2);
    viewer.findPrevious();
    viewer.findPrevious();
    expect(viewer.page).toBe(5);
    viewer.clearSearch();
    await viewer.updateComplete;
    await vi.waitFor(() => expect(marks(viewer)).toEqual([]));
  });

  it('opens with Ctrl+F and closes with Escape', async () => {
    const { viewer } = await open();
    press(getPart(viewer, '.viewport'), 'f', { ctrlKey: true });
    await vi.waitFor(() =>
      expect(getPart(viewer, '.search input')).not.toBeNull(),
    );
    press(getPart(viewer, '.search input'), 'Escape');
    await viewer.updateComplete;
    expect(getPart(viewer, '.search')).toBeNull();
  });
});

describe('war-pdf-viewer side panel and toolbar', () => {
  it('lists thumbnails and marks the current page', async () => {
    const { viewer } = await open({}, { sidebar: 'thumbnails' });
    await vi.waitFor(() =>
      expect(
        getShadow(viewer).querySelectorAll('[data-thumbnail]'),
      ).toHaveLength(5),
    );
    await click(viewer, '[data-thumbnail="4"]');
    expect(viewer.page).toBe(4);
    await vi.waitFor(() =>
      expect(
        getPart(viewer, '[aria-current=page]').dataset['thumbnail'],
      ).toBe('4'),
    );
  });

  it('shows the outline without unsafe links', async () => {
    const { viewer } = await open({}, { sidebar: 'outline' });
    await vi.waitFor(() =>
      expect(getShadow(viewer).textContent).toContain('Third'),
    );
    expect(
      [...getShadow(viewer).querySelectorAll('.outline a')].map(
        (a) => a.textContent,
      ),
    ).toEqual(['Site']);
    await click(viewer, '.twisty[aria-expanded=true]');
    expect(getShadow(viewer).textContent).not.toContain('Third');
  });

  it('keeps one button in the tab order and moves with arrows', async () => {
    const { viewer } = await open();
    const buttons = () => [
      ...getShadow(viewer).querySelectorAll<HTMLButtonElement>(
        '[role=toolbar] button.control',
      ),
    ];
    await vi.waitFor(() =>
      expect(buttons().filter((b) => b.tabIndex === 0)).toHaveLength(1),
    );
    const first = buttons()[0]!;
    first.focus();
    press(first, 'ArrowRight');
    expect(getShadow(viewer).activeElement).not.toBe(first);
    press(getShadow(viewer).activeElement!, 'Home');
    expect(getShadow(viewer).activeElement).toBe(first);
  });

  it('hides actions that are disabled and has named buttons', async () => {
    const { viewer } = await open(
      {},
      { disablePrint: true, disableDownload: true, disableSearch: true },
    );
    for (const name of ['Print', 'Download', 'Search'])
      expect(getPart(viewer, `[data-name=pdfViewer${name}]`)).toBeNull();
    for (const button of getShadow(viewer).querySelectorAll('button.control'))
      expect(button.getAttribute('aria-label')).toBeTruthy();
  });
});
