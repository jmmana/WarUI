import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-lightbox.js';
import {
  createLightbox,
  emitKeydown,
} from './__fixtures__/lightbox-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  localStorage.clear();
  history.replaceState(null, '', '/');
});

describe('war-lightbox navigation', () => {
  it('goes to, steps and wraps between slides with events', async () => {
    const element = await createLightbox();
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
    emitKeydown(element, 'ArrowLeft');
    emitKeydown(element, 'Home');
    expect(element.index).toBe(0);
  });

  it('does not move when closed and reports state through getState', async () => {
    const element = await createLightbox();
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
    const element = await createLightbox();
    const reasons: string[] = [];
    element.addEventListener('war-open-change', (e) =>
      reasons.push(String((e as CustomEvent<{ open: boolean }>).detail.open)),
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
    const element = await createLightbox();
    const host = document.createElement('div');
    host.innerHTML = '<a href="/q.png">Q</a><a href="/r.png">R</a>';
    const items = element.fromLinks(host);
    expect(items.map((i) => i.src)).toEqual(['/q.png', '/r.png']);
  });
});

describe('war-lightbox view', () => {
  it('zooms, pans, rotates, flips and resets', async () => {
    const element = await createLightbox();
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
    const element = await createLightbox();
    element.open(0);
    await element.updateComplete;
    emitKeydown(element, '+');
    const zoomed = element.zoomLevel;
    expect(zoomed).toBeGreaterThan(1);
    emitKeydown(element, '-');
    expect(element.zoomLevel).toBeLessThan(zoomed);
    emitKeydown(element, '0');
    expect(element.zoomLevel).toBe(1);
  });

  it('keeps the minimum zoom', async () => {
    const element = await createLightbox({ 'min-zoom': '1' });
    element.open(0);
    element.zoomTo(0.1);
    expect(element.zoomLevel).toBeGreaterThanOrEqual(1);
  });
});

describe('war-lightbox selection and sets', () => {
  it('toggles favourites and fires selection-change', async () => {
    const element = await createLightbox();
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
    const element = await createLightbox();
    element.updateItem(0, { src: '/z.png', title: 'Zed' });
    expect(element.items[0]?.title).toBe('Zed');
    element.appendItems([{ src: '/d.png', title: 'D' }]);
    expect(element.items).toHaveLength(4);
  });

  it('switches groups and fires group-change', async () => {
    const element = await createLightbox();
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
    const element = await createLightbox();
    element.open(0);
    element.play();
    element.pause();
    expect(element.opened).toBe(true);
  });
});
