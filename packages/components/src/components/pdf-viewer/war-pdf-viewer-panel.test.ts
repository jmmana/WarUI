import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createFakeEngine,
  createViewer,
  getPart,
  getShadow,
  getDrawnViewer,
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
  await getDrawnViewer(viewer);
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
      expect(getPart(viewer, '[aria-current=page]').dataset['thumbnail']).toBe(
        '4',
      ),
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
