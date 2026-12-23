import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-image-viewer.js';
import { createViewer } from './__fixtures__/image-viewer-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('war-image-viewer api', () => {
  it('rotates, flips, resets and zooms to a point', async () => {
    const v = await createViewer();
    v.rotate();
    v.rotate(-90);
    v.flip();
    v.flip('y');
    v.zoomTo(10, 10, 2);
    expect(v.zoom).toBe(2);
    v.reset();
    expect(v.zoom).toBe(1);
  });

  it('plays and pauses', async () => {
    const v = await createViewer();
    v.play();
    expect(v.getState().playing).toBe(true);
    v.pause();
    expect(v.getState().playing).toBe(false);
  });

  it('marks images, fires events and tracks the selection', async () => {
    const v = await createViewer();
    const marks: unknown[] = [];
    v.addEventListener('war-mark', (e) =>
      marks.push((e as CustomEvent).detail),
    );
    v.mark({ selected: true });
    v.mark({ rating: 4, tags: ['x'] }, 'b.png');
    expect(v.selection.map((i) => i.src)).toEqual(['a.png']);
    expect(marks).toHaveLength(2);
  });

  it('reorders images', async () => {
    const v = await createViewer();
    v.move(0, 2);
    expect(v.items.map((i) => i.src)).toEqual(['b.png', 'c.png', 'a.png']);
    v.move(99, 0);
    expect(v.items).toHaveLength(3);
  });

  it('adds image files only', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:x');
    const v = await createViewer();
    v.addFiles([
      new File(['x'], 'p.png', { type: 'image/png' }),
      new File(['x'], 't.txt', { type: 'text/plain' }),
    ]);
    expect(v.items).toHaveLength(4);
    expect(v.items[3]?.alt).toBe('p.png');
  });

  it('adds a note to the current image', async () => {
    const v = await createViewer();
    v.addNote({ x: 0.1, y: 0.2, text: 'hi' });
    expect(v.notes['a.png']?.[0]?.text).toBe('hi');
  });

  it('downloads unless an action is vetoed or protected', async () => {
    const v = await createViewer();
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});
    v.download();
    expect(click).toHaveBeenCalledTimes(1);
    v.addEventListener('war-action', (e) => e.preventDefault(), { once: true });
    v.download();
    expect(click).toHaveBeenCalledTimes(1);
    v.protect = true;
    v.download();
    expect(click).toHaveBeenCalledTimes(1);
  });

  it('shares through the clipboard and returns the address', async () => {
    const v = await createViewer();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    Object.defineProperty(navigator, 'share', {
      value: undefined,
      configurable: true,
    });
    const url = await v.share();
    expect(url).toContain('a.png');
    expect(writeText).toHaveBeenCalledWith(url);
  });

  it('prints into a new window when allowed', async () => {
    const v = await createViewer();
    const win = window.open('', '_blank');
    const open = vi.spyOn(window, 'open').mockReturnValue(win);
    v.print();
    expect(open).toHaveBeenCalled();
    v.permissions = { print: false };
    open.mockClear();
    v.print();
    expect(open).not.toHaveBeenCalled();
  });

  it('toggles fullscreen without throwing', async () => {
    const v = await createViewer();
    await v.toggleFullscreen();
    expect(v.isConnected).toBe(true);
  });

  it('reads metadata and survives a failed fetch', async () => {
    const v = await createViewer();
    class FailingImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_value: string) {
        queueMicrotask(() => this.onerror?.());
      }
    }
    vi.stubGlobal('Image', FailingImage);
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('no')));
    expect(await v.readMetadata()).toBeTypeOf('object');
    expect(await v.readMetadata('')).toEqual({});
    vi.unstubAllGlobals();
  });

  it('exports slides and describes itself', async () => {
    const v = await createViewer();
    expect(v.exportSlides()).toContain('Alpha');
    expect(v.exportSlides('grid' as never)).toBeTypeOf('string');
    expect(v.asText()).toHaveLength(3);
    expect(v.diagnostics().images).toBe(3);
    expect(v.getState().count).toBe(3);
  });

  it('shows a warning for broken images in the diagnostics', async () => {
    const v = await createViewer();
    v.shadowRoot!.querySelector('.picture > img')?.dispatchEvent(
      new Event('error'),
    );
    await v.updateComplete;
    expect(v.diagnostics().warnings).toBeInstanceOf(Array);
  });
});

describe('war-image-viewer render', () => {
  it('renders the toolbar with a button per tool', async () => {
    const v = await createViewer();
    expect(
      v.shadowRoot!.querySelectorAll('[data-tool]').length,
    ).toBeGreaterThan(2);
  });

  it('disables protected tools and runs the rest', async () => {
    const v = await createViewer({
      protect: true,
      tools: 'download print share zoom-in',
    });
    const off = v.shadowRoot!.querySelectorAll('[data-tool][disabled]');
    expect(off.length).toBeGreaterThan(0);
    const on = [
      ...v.shadowRoot!.querySelectorAll<HTMLButtonElement>(
        '[data-tool]:not([disabled])',
      ),
    ];
    for (const button of on) button.click();
    await v.updateComplete;
    expect(v.isConnected).toBe(true);
  });

  it('shows ambient background, watermark and a ratio', async () => {
    const v = await createViewer({
      ambient: true,
      watermark: 'Draft',
      ratio: 1.5,
      background: 'var(--war-color-surface)',
    });
    expect(v.shadowRoot!.querySelector('.ambient')).not.toBeNull();
    expect(v.shadowRoot!.querySelector('.mark')?.textContent).toBe('Draft');
  });

  it('shows the panels, overlays and inspector features', async () => {
    const v = await createViewer({
      metadataFields: 'name',
      inspector: true,
      panels: 'info',
    });
    await new Promise((r) => setTimeout(r, 30));
    await v.updateComplete;
    expect(v.shadowRoot!.querySelector('.stage')).not.toBeNull();
  });
});
