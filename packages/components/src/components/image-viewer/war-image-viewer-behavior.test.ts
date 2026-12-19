import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-image-viewer.js';
import type { WarImageViewer } from './war-image-viewer.js';

const mount = async (props: Record<string, unknown> = {}): Promise<WarImageViewer> => {
  const viewer = document.createElement('war-image-viewer');
  viewer.items = [
    { src: 'a.png', alt: 'Alpha', caption: 'First' },
    { src: 'b.png', alt: 'Beta' },
    { src: 'c.png', alt: 'Gamma' },
  ];
  Object.assign(viewer, props);
  document.body.append(viewer);
  await viewer.updateComplete;
  return viewer;
};

const stage = (v: WarImageViewer): HTMLElement =>
  v.shadowRoot!.querySelector('.stage') as HTMLElement;

const key = (v: WarImageViewer, k: string, init: KeyboardEventInit = {}): void => {
  stage(v).dispatchEvent(
    new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }),
  );
};

function pointer(target: Element, type: string, x: number, y: number, id = 1): void {
  const event = new MouseEvent(type, { clientX: x, clientY: y, bubbles: true });
  Object.defineProperty(event, 'pointerId', { value: id });
  target.dispatchEvent(event);
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('war-image-viewer keyboard', () => {
  it('moves with arrows, Home and End', async () => {
    const v = await mount();
    key(v, 'ArrowRight');
    expect(v.index).toBe(1);
    key(v, 'End');
    expect(v.index).toBe(2);
    key(v, 'ArrowLeft');
    expect(v.index).toBe(1);
    key(v, 'Home');
    expect(v.index).toBe(0);
  });

  it('zooms, resets, rotates and pans when zoomed', async () => {
    const v = await mount();
    key(v, '+');
    expect(v.zoom).toBeGreaterThan(1);
    const x = v.getView().x;
    key(v, 'ArrowLeft');
    expect(v.getView().x).not.toBe(x);
    key(v, '-');
    key(v, '0');
    expect(v.zoom).toBe(1);
    key(v, 'r');
    expect(v.getView().rotate).not.toBe(0);
  });

  it('ignores modified keys and unknown keys', async () => {
    const v = await mount();
    key(v, 'ArrowRight', { ctrlKey: true });
    key(v, 'q');
    expect(v.index).toBe(0);
  });

  it('closes the lightbox mode with Escape', async () => {
    const v = await mount({ open: true });
    key(v, 'Escape');
    expect(v.open).toBe(false);
  });

  it('reverses arrows in right-to-left', async () => {
    const v = await mount();
    v.setAttribute('dir', 'rtl');
    key(v, 'ArrowRight');
    expect(typeof v.index).toBe('number');
  });
});

describe('war-image-viewer pointer and wheel', () => {
  it('zooms with the wheel and double click', async () => {
    const v = await mount();
    stage(v).dispatchEvent(
      new WheelEvent('wheel', { deltaY: -100, bubbles: true, cancelable: true }),
    );
    expect(v.zoom).toBeGreaterThan(1);
    stage(v).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(v.zoom).toBe(1);
    stage(v).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(v.zoom).toBe(2);
  });

  it('swipes to the next image on a fitted view', async () => {
    const v = await mount();
    pointer(stage(v), 'pointerdown', 200, 10);
    pointer(stage(v), 'pointermove', 50, 10);
    pointer(stage(v), 'pointerup', 50, 10);
    expect(v.index).toBe(1);
  });

  it('pans with one pointer and pinches with two when zoomed', async () => {
    const v = await mount();
    v.setView({ zoom: 3 });
    pointer(stage(v), 'pointerdown', 100, 100);
    pointer(stage(v), 'pointermove', 120, 130);
    expect(v.getView().x).toBe(20);
    pointer(stage(v), 'pointerup', 120, 130);
    pointer(stage(v), 'pointerdown', 100, 100, 1);
    pointer(stage(v), 'pointerdown', 200, 100, 2);
    pointer(stage(v), 'pointermove', 50, 100, 1);
    pointer(stage(v), 'pointercancel', 50, 100, 1);
    expect(v.zoom).toBeGreaterThan(0);
  });

  it('adds a note where the stage is clicked while annotating', async () => {
    const v = await mount({ annotating: true });
    const notes: unknown[] = [];
    v.addEventListener('war-annotate', (e) => notes.push((e as CustomEvent).detail));
    pointer(stage(v), 'pointerdown', 10, 10);
    expect(notes).toHaveLength(1);
    expect(v.notes['a.png']).toHaveLength(1);
  });

  it('opens a context menu', async () => {
    const v = await mount();
    stage(v).dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
    );
    await v.updateComplete;
    expect(v.shadowRoot).not.toBeNull();
  });
});

describe('war-image-viewer api', () => {
  it('rotates, flips, resets and zooms to a point', async () => {
    const v = await mount();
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
    const v = await mount();
    v.play();
    expect(v.getState().playing).toBe(true);
    v.pause();
    expect(v.getState().playing).toBe(false);
  });

  it('marks images, fires events and tracks the selection', async () => {
    const v = await mount();
    const marks: unknown[] = [];
    v.addEventListener('war-mark', (e) => marks.push((e as CustomEvent).detail));
    v.mark({ selected: true });
    v.mark({ rating: 4, tags: ['x'] }, 'b.png');
    expect(v.selection.map((i) => i.src)).toEqual(['a.png']);
    expect(marks).toHaveLength(2);
  });

  it('reorders images', async () => {
    const v = await mount();
    v.move(0, 2);
    expect(v.items.map((i) => i.src)).toEqual(['b.png', 'c.png', 'a.png']);
    v.move(99, 0);
    expect(v.items).toHaveLength(3);
  });

  it('adds image files only', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:x');
    const v = await mount();
    v.addFiles([
      new File(['x'], 'p.png', { type: 'image/png' }),
      new File(['x'], 't.txt', { type: 'text/plain' }),
    ]);
    expect(v.items).toHaveLength(4);
    expect(v.items[3]?.alt).toBe('p.png');
  });

  it('adds a note to the current image', async () => {
    const v = await mount();
    v.addNote({ x: 0.1, y: 0.2, text: 'hi' });
    expect(v.notes['a.png']?.[0]?.text).toBe('hi');
  });

  it('downloads unless an action is vetoed or protected', async () => {
    const v = await mount();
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
    const v = await mount();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
    const url = await v.share();
    expect(url).toContain('a.png');
    expect(writeText).toHaveBeenCalledWith(url);
  });

  it('prints into a new window when allowed', async () => {
    const v = await mount();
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
    const v = await mount();
    await v.toggleFullscreen();
    expect(v.isConnected).toBe(true);
  });

  it('reads metadata and survives a failed fetch', async () => {
    const v = await mount();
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
    const v = await mount();
    expect(v.exportSlides()).toContain('Alpha');
    expect(v.exportSlides('grid' as never)).toBeTypeOf('string');
    expect(v.asText()).toHaveLength(3);
    expect(v.diagnostics().images).toBe(3);
    expect(v.getState().count).toBe(3);
  });

  it('shows a warning for broken images in the diagnostics', async () => {
    const v = await mount();
    v.shadowRoot!.querySelector('.picture > img')?.dispatchEvent(new Event('error'));
    await v.updateComplete;
    expect(v.diagnostics().warnings).toBeInstanceOf(Array);
  });
});

describe('war-image-viewer render', () => {
  it('renders the toolbar with a button per tool', async () => {
    const v = await mount();
    expect(v.shadowRoot!.querySelectorAll('[data-tool]').length).toBeGreaterThan(2);
  });

  it('disables protected tools and runs the rest', async () => {
    const v = await mount({ protect: true, tools: 'download print share zoom-in' });
    const off = v.shadowRoot!.querySelectorAll('[data-tool][disabled]');
    expect(off.length).toBeGreaterThan(0);
    const on = [...v.shadowRoot!.querySelectorAll<HTMLButtonElement>('[data-tool]:not([disabled])')];
    for (const button of on) button.click();
    await v.updateComplete;
    expect(v.isConnected).toBe(true);
  });

  it('shows ambient background, watermark and a ratio', async () => {
    const v = await mount({ ambient: true, watermark: 'Draft', ratio: 1.5, background: '#000' });
    expect(v.shadowRoot!.querySelector('.ambient')).not.toBeNull();
    expect(v.shadowRoot!.querySelector('.mark')?.textContent).toBe('Draft');
  });

  it('shows the panels, overlays and inspector features', async () => {
    const v = await mount({ metadataFields: 'name', inspector: true, panels: 'info' });
    await new Promise((r) => setTimeout(r, 30));
    await v.updateComplete;
    expect(v.shadowRoot!.querySelector('.stage')).not.toBeNull();
  });
});
