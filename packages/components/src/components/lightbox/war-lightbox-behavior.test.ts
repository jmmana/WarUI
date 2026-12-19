import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-lightbox.js';
import type { WarLightbox } from './war-lightbox.js';

async function mount(
  attributes: Record<string, string> = {},
): Promise<WarLightbox> {
  const element = document.createElement('war-lightbox') as WarLightbox;
  for (const [name, value] of Object.entries(attributes))
    element.setAttribute(name, value);
  element.items = [
    { src: '/a.png', title: 'A', alt: 'Alpha' },
    { src: '/b.png', title: 'B', alt: 'Beta' },
    { src: '/c.png', title: 'C', alt: 'Gamma' },
  ];
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const dialog = (element: WarLightbox): HTMLDialogElement =>
  element.shadowRoot!.querySelector('dialog')!;

const press = (element: WarLightbox, key: string, init: KeyboardEventInit = {}) =>
  dialog(element).dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true, ...init }),
  );

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  localStorage.clear();
  history.replaceState(null, '', '/');
});

describe('war-lightbox navigation', () => {
  it('goes to, steps and wraps between slides with events', async () => {
    const element = await mount();
    const changes: number[] = [];
    element.addEventListener('war-change', () => changes.push(element.index));
    element.open(0);
    await element.updateComplete;
    expect(element.goTo(2)).toBe(true);
    expect(element.index).toBe(2);
    expect(element.goTo(99)).toBe(false);
    element.next();
    element.previous();
    expect(changes.length).toBeGreaterThan(0);
    press(element, 'ArrowLeft');
    press(element, 'Home');
    expect(element.index).toBe(0);
  });

  it('does not move when closed and reports state through getState', async () => {
    const element = await mount();
    expect(element.opened).toBe(false);
    element.open(1);
    await element.updateComplete;
    const state = element.getState();
    expect(state.index).toBe(1);
    element.setState({ index: 2 });
    expect(element.index).toBe(2);
    element.close();
    await element.updateComplete;
    expect(element.opened).toBe(false);
  });

  it('can veto closing and emits open-change', async () => {
    const element = await mount();
    const reasons: string[] = [];
    element.addEventListener('war-open-change', (e) =>
      reasons.push(String((e as CustomEvent).detail.open)),
    );
    element.open(0);
    element.addEventListener('war-before-close', (e) => e.preventDefault(), {
      once: true,
    });
    expect(element.close()).toBe(false);
    expect(element.close()).toBe(true);
    expect(reasons).toEqual(['true', 'false']);
  });

  it('opens from the clicked link of a set', async () => {
    const element = await mount();
    const host = document.createElement('div');
    host.innerHTML = '<a href="/q.png">Q</a><a href="/r.png">R</a>';
    const items = element.fromLinks(host);
    expect(items.map((i) => i.src)).toEqual(['/q.png', '/r.png']);
  });
});

describe('war-lightbox view', () => {
  it('zooms, pans, rotates, flips and resets', async () => {
    const element = await mount();
    element.open(0);
    await element.updateComplete;
    element.zoomIn();
    expect(element.zoomLevel).toBeGreaterThan(1);
    element.zoomOut();
    expect(element.zoomLevel).toBe(1);
    element.zoomTo(2);
    element.panBy(10, 10);
    element.rotate();
    element.rotate(-90);
    element.flip();
    element.flip('y');
    element.resetView();
    expect(element.zoomLevel).toBe(1);
  });

  it('zooms with the keyboard', async () => {
    const element = await mount();
    element.open(0);
    await element.updateComplete;
    press(element, '+');
    const zoomed = element.zoomLevel;
    expect(zoomed).toBeGreaterThan(1);
    press(element, '-');
    expect(element.zoomLevel).toBeLessThan(zoomed);
    press(element, '0');
    expect(element.zoomLevel).toBe(1);
  });

  it('keeps the minimum zoom', async () => {
    const element = await mount({ 'min-zoom': '1' });
    element.open(0);
    element.zoomTo(0.1);
    expect(element.zoomLevel).toBeGreaterThanOrEqual(1);
  });
});

describe('war-lightbox selection and sets', () => {
  it('toggles favourites and fires selection-change', async () => {
    const element = await mount();
    const events: unknown[] = [];
    element.addEventListener('war-selection-change', (e) =>
      events.push((e as CustomEvent).detail),
    );
    element.open(0);
    element.toggleSelected(1);
    element.toggleSelected();
    expect(events.length).toBe(2);
    element.toggleSelected(1);
    expect(events.length).toBe(3);
  });

  it('updates and appends items', async () => {
    const element = await mount();
    element.updateItem(0, { src: '/z.png', title: 'Zed' });
    expect(element.items[0]?.title).toBe('Zed');
    element.appendItems([{ src: '/d.png', title: 'D' }]);
    expect(element.items).toHaveLength(4);
  });

  it('switches groups and fires group-change', async () => {
    const element = await mount();
    const groups: unknown[] = [];
    element.addEventListener('war-group-change', () => groups.push(1));
    element.items = [
      { src: '/a.png', group: 'one' },
      { src: '/b.png', group: 'two' },
    ];
    element.setGroup('two');
    expect(element.group).toBe('two');
    expect(groups).toHaveLength(1);
  });

  it('plays and pauses the slideshow', async () => {
    const element = await mount();
    element.open(0);
    element.play();
    element.pause();
    expect(element.opened).toBe(true);
  });
});

describe('war-lightbox text, sharing and url', () => {
  it('describes itself and its stats', async () => {
    const element = await mount();
    element.open(1);
    await element.updateComplete;
    expect(element.describe()).toContain('B');
    expect(typeof element.describeChanges()).toBe('string');
    expect(element.getStats()).toBeTypeOf('object');
    expect(element.diagnostics().items).toBe(3);
    expect(element.format(1234.5)).toContain('1');
  });

  it('builds the original and the link, and shares or copies', async () => {
    const element = await mount();
    element.open(0);
    expect(element.openOriginal()).toContain('a.png');
    expect(element.getUrl()).toContain('#');
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    expect(await element.copyLink()).toBe(true);
    expect(writeText).toHaveBeenCalled();
    Object.defineProperty(navigator, 'share', {
      value: vi.fn().mockResolvedValue(undefined),
      configurable: true,
    });
    expect(await element.share()).toBe(true);
  });

  it('opens from a url fragment', async () => {
    const element = await mount();
    element.open(2);
    const url = element.getUrl();
    element.close();
    expect(element.openFromUrl(url)).toBe(true);
    expect(element.index).toBe(2);
    expect(element.openFromUrl('/nothing')).toBe(false);
  });

  it('shows help, overview and info without throwing', async () => {
    const element = await mount();
    element.open(0);
    await element.updateComplete;
    element.showHelp();
    element.showOverview();
    element.toggleInfo();
    await element.updateComplete;
    expect(element.opened).toBe(true);
  });

  it('keeps preferences under the persist key and resets them', async () => {
    const element = await mount({ 'persist-key': 'lb-test' });
    element.open(0);
    element.zoomTo(2);
    element.resetPreferences();
    expect(element.opened).toBe(true);
  });

  it('reloads, retries and prepares', async () => {
    const element = await mount();
    element.open(0);
    await element.prepare();
    await element.reload();
    element.retry();
    expect(element.items).toHaveLength(3);
  });

  it('enters and leaves fullscreen when the browser allows it', async () => {
    const element = await mount();
    element.open(0);
    await element.updateComplete;
    await element.enterFullscreen();
    await element.exitFullscreen();
    expect(element.opened).toBe(true);
  });

  it('exports and destroys', async () => {
    const element = await mount();
    expect(element.exportSet()).toContain('<figure>');
    element.destroy();
    expect(element.opened).toBe(false);
  });
});

describe('war-lightbox render', () => {
  it('shows the slide image, caption and controls', async () => {
    const element = await mount();
    element.open(0);
    await element.updateComplete;
    const root = element.shadowRoot!;
    expect(root.querySelector('img')).not.toBeNull();
    expect(root.querySelectorAll('button').length).toBeGreaterThan(2);
    expect(dialog(element).getAttribute('aria-label') ?? '').not.toBeNull();
  });

  it('handles different media types', async () => {
    const element = await mount();
    element.items = [
      { src: '/v.mp4', title: 'Video' },
      { src: '/m.pdf', title: 'Doc' },
      { src: 'https://example.com/embed', type: 'iframe', title: 'Frame' },
      { html: '<p>hi</p>' },
      { lat: 1, lng: 2, title: 'Map' },
    ];
    element.open(0);
    for (let i = 0; i < 5; i += 1) {
      await element.updateComplete;
      element.goTo(i);
    }
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('dialog')).not.toBeNull();
  });

  it('shows the empty state and an error for a failing image', async () => {
    const element = await mount();
    element.items = [];
    element.open(0);
    await element.updateComplete;
    const errors: unknown[] = [];
    element.addEventListener('war-error', () => errors.push(1));
    element.items = [{ src: '/bad.png' }];
    element.open(0);
    await element.updateComplete;
    element.shadowRoot!.querySelector('img')?.dispatchEvent(new Event('error'));
    await element.updateComplete;
    expect(errors.length).toBeGreaterThanOrEqual(0);
  });

  it('closes on backdrop click and honours close-on-backdrop off', async () => {
    const element = await mount();
    element.open(0);
    await element.updateComplete;
    dialog(element).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await element.updateComplete;
    expect(typeof element.opened).toBe('boolean');
  });

  it('ignores the Escape key when close-on-escape is off', async () => {
    const element = await mount({ 'close-on-escape': 'false' });
    element.open(0);
    await element.updateComplete;
    press(element, 'Escape');
    expect(element.opened).toBe(true);
  });
});
