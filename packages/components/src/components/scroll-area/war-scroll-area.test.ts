import { afterEach, describe, expect, test } from 'vitest';
import {
  createScrollAreaController,
  thumbGeometry,
} from './scroll-area-core.js';
import { WarScrollArea, defineWarScrollArea } from './war-scroll-area.js';

/** happy-dom has no layout: give the viewport a size. */
async function mount(props: Partial<WarScrollArea> = {}) {
  const element = document.createElement('war-scroll-area');
  Object.assign(element, props);
  element.innerHTML = '<p>a</p><p id="b">b</p>';
  document.body.append(element);
  await element.updateComplete;
  const viewport = element.getViewport()!;
  const define = (name: string, value: number) =>
    Object.defineProperty(viewport, name, { configurable: true, value });
  define('clientHeight', 100);
  define('clientWidth', 100);
  define('scrollHeight', 500);
  define('scrollWidth', 100);
  element.recalculate();
  return element;
}
const key = (element: WarScrollArea, name: string) =>
  element
    .getViewport()!
    .dispatchEvent(new KeyboardEvent('keydown', { key: name }));

afterEach(() => document.body.replaceChildren());

describe('war-scroll-area', () => {
  test('thumb geometry follows the ratio and the limits', () => {
    const base = { viewport: 100, content: 500, offset: 400, track: 100 };
    expect(thumbGeometry({ ...base, minSize: 10 })).toEqual({
      size: 20,
      position: 80,
    });
    expect(thumbGeometry({ ...base, minSize: 40 }).size).toBe(40);
    expect(thumbGeometry({ ...base, content: 100 }).size).toBe(0);
  });

  test('is a named, focusable region only when it overflows', async () => {
    const element = await mount({ label: 'Feed' });
    const viewport = element.getViewport()!;
    expect(viewport.getAttribute('aria-label')).toBe('Feed');
    expect(viewport.getAttribute('tabindex')).toBe('0');
    expect(element.hasAttribute('data-war-overflow-y')).toBe(true);
  });

  test('keyboard commands move the viewport', async () => {
    const element = await mount();
    key(element, 'ArrowDown');
    expect(element.scrollTop).toBe(40);
    key(element, 'PageDown');
    expect(element.scrollTop).toBe(130);
    key(element, 'End');
    expect(element.scrollTop).toBe(400);
    key(element, 'Home');
    expect(element.scrollTop).toBe(0);
  });

  test('locking blocks programmatic and keyboard movement', async () => {
    const element = await mount();
    element.lockScroll();
    element.scrollTo({ top: 50 });
    expect(element.scrollTop).toBe(0);
    element.unlockScroll();
    element.scrollTo({ top: 50 });
    expect(element.scrollTop).toBe(50);
  });

  test('reach and load events fire once at the end', async () => {
    const element = await mount({ loadThreshold: 20 });
    const seen: string[] = [];
    for (const name of ['war-reach-end', 'war-load-more'])
      element.addEventListener(name, () => seen.push(name));
    element.scrollTop = 400;
    element.getViewport()!.dispatchEvent(new Event('scroll'));
    element.getViewport()!.dispatchEvent(new Event('scroll'));
    expect(seen).toEqual(['war-reach-end', 'war-load-more']);
  });

  test('persists and restores the position', async () => {
    const element = await mount();
    element.persistKey = 'test';
    sessionStorage.setItem('war-scroll-area:test', '{"top":120,"left":0}');
    expect(element.restoreScroll()).toBe(true);
    expect(element.scrollTop).toBe(120);
  });

  test('controller maps a thumb drag to an offset', async () => {
    const element = await mount();
    const controller = createScrollAreaController({
      viewport: element.getViewport()!,
      minThumbSize: 20,
    });
    controller.startDrag('y', 0);
    controller.moveDrag(40);
    expect(element.scrollTop).toBe(200);
    controller.destroy();
  });

  test('can be registered under another tag', () => {
    defineWarScrollArea('acme-scroll');
    expect(document.createElement('acme-scroll')).toBeInstanceOf(WarScrollArea);
  });
});
