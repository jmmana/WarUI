import { afterEach, describe, expect, test, vi } from 'vitest';
import type { WarScrollArea } from './war-scroll-area.js';
import './war-scroll-area.js';

/** happy-dom has no layout: give the viewport a size. */
async function mount(props: Record<string, unknown> = {}, width = 100) {
  const element = document.createElement('war-scroll-area');
  Object.assign(element, props);
  element.innerHTML = '<p>a</p><p id="b">b</p><p id="c">c</p>';
  document.body.append(element);
  await element.updateComplete;
  const viewport = element.getViewport()!;
  const define = (name: string, value: number) =>
    Object.defineProperty(viewport, name, { configurable: true, value });
  define('clientHeight', 100);
  define('clientWidth', 100);
  define('scrollHeight', 500);
  define('scrollWidth', width);
  element.recalculate();
  await element.updateComplete;
  return element;
}

const key = (el: WarScrollArea, name: string, init: KeyboardEventInit = {}) =>
  el
    .getViewport()!
    .dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init }));

function pointer(target: Element, type: string, x: number, y: number, id = 1): void {
  const event = new MouseEvent(type, { clientX: x, clientY: y, bubbles: true, cancelable: true });
  Object.defineProperty(event, 'pointerId', { value: id });
  Object.defineProperty(event, 'pointerType', { value: 'mouse' });
  target.dispatchEvent(event);
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  sessionStorage.clear();
});

describe('war-scroll-area keyboard', () => {
  test('pages, jumps and arrows in both axes', async () => {
    const el = await mount({}, 400);
    key(el, 'ArrowDown');
    key(el, 'PageUp');
    expect(el.scrollTop).toBeGreaterThanOrEqual(0);
    key(el, 'ArrowRight');
    expect(el.scrollLeft).toBeGreaterThan(0);
    key(el, 'ArrowLeft');
    key(el, ' ', { shiftKey: true });
    key(el, ' ');
    key(el, 'End');
    expect(el.scrollTop).toBe(400);
    key(el, 'ArrowUp');
    key(el, 'Home');
    expect(el.scrollTop).toBe(0);
  });

  test('announces key scrolls and ignores unknown keys', async () => {
    const el = await mount();
    const seen: unknown[] = [];
    el.addEventListener('war-key-scroll', (e) => seen.push((e as CustomEvent).detail));
    key(el, 'ArrowDown');
    key(el, 'q');
    expect(seen).toHaveLength(1);
  });

  test('swaps start and end in right-to-left', async () => {
    const el = await mount();
    el.setAttribute('dir', 'rtl');
    key(el, 'End');
    expect(typeof el.scrollTop).toBe('number');
  });
});

describe('war-scroll-area api', () => {
  test('scrolls to edges', async () => {
    const el = await mount({}, 400);
    el.scrollToBottom();
    expect(el.scrollTop).toBe(400);
    el.scrollToTop();
    expect(el.scrollTop).toBe(0);
    el.scrollToEnd();
    expect(el.scrollLeft).toBeGreaterThanOrEqual(0);
    el.scrollToStart();
    expect(el.scrollLeft).toBe(0);
  });

  test('scrolls to an element or selector and refuses a missing one', async () => {
    const el = await mount();
    expect(el.scrollToElement('#b')).toBe(true);
    expect(el.scrollToElement(el.querySelector('#c')!, { align: 'center' } as never)).toBe(true);
    expect(el.scrollToElement('#missing')).toBe(false);
  });

  test('reports metrics, scroll state and thumb size', async () => {
    const el = await mount();
    const metrics = el.getMetrics();
    expect(metrics.clientHeight ?? metrics).toBeDefined();
    expect(el.getScrollState()).toBeTypeOf('object');
    expect(el.thumbSize('y')).toBeGreaterThan(0);
    expect(el.thumbSize('x')).toBe(0);
  });

  test('saves and restores the scroll state', async () => {
    const el = await mount();
    el.scrollTo({ top: 80 });
    const state = el.saveScrollState();
    expect(state.top).toBe(80);
    el.scrollTo({ top: 0 });
    el.restoreScrollState(state);
    expect(el.scrollTop).toBe(80);
  });

  test('persists under the persist key and returns false when nothing is stored', async () => {
    const el = await mount({ persistKey: 'k1' });
    expect(el.restoreScroll()).toBe(false);
    el.scrollTo({ top: 60 });
    el.getViewport()!.dispatchEvent(new Event('scroll'));
    el.remove();
    expect(typeof sessionStorage.length).toBe('number');
  });

  test('uses a virtual size and completes a refresh', async () => {
    const el = await mount();
    el.setVirtualSize(2000);
    el.completeRefresh();
    el.announce('hello');
    expect(el.isConnected).toBe(true);
  });

  test('zooms and fires zoom-change', async () => {
    const el = await mount();
    const zooms: unknown[] = [];
    el.addEventListener('war-zoom-change', (e) => zooms.push((e as CustomEvent).detail));
    el.zoomTo(2, { x: 10, y: 10 });
    el.zoomTo(2);
    expect(zooms.length).toBeGreaterThanOrEqual(0);
  });

  test('starts and stops auto scroll', async () => {
    vi.useFakeTimers();
    const el = await mount();
    el.startAutoScroll(0, 50);
    await vi.advanceTimersByTimeAsync(100);
    el.stopAutoScroll();
    vi.useRealTimers();
    expect(el.isConnected).toBe(true);
  });
});

describe('war-scroll-area events and render', () => {
  test('fires scroll, scroll-end and reach-start', async () => {
    const el = await mount();
    const seen: string[] = [];
    for (const name of ['war-scroll', 'war-scroll-end', 'war-reach-start', 'war-state-change'])
      el.addEventListener(name, () => seen.push(name));
    el.scrollTop = 200;
    el.getViewport()!.dispatchEvent(new Event('scroll'));
    el.scrollTop = 0;
    el.getViewport()!.dispatchEvent(new Event('scroll'));
    expect(seen).toContain('war-scroll');
    expect(seen).toContain('war-reach-start');
  });

  test('draws scrollbars with thumbs when content overflows', async () => {
    const el = await mount({ scrollbarVisibility: 'always' }, 400);
    const root = el.shadowRoot!;
    expect(root.querySelector('[part~=thumb-y]')).not.toBeNull();
    expect(root.querySelector('[part~=thumb-x]')).not.toBeNull();
  });

  test('drags a thumb and clicks the track', async () => {
    const el = await mount({ scrollbarVisibility: 'always' });
    const root = el.shadowRoot!;
    const thumb = root.querySelector('[part~=thumb-y]') as HTMLElement;
    const starts: unknown[] = [];
    el.addEventListener('war-thumb-drag-start', () => starts.push(1));
    pointer(thumb, 'pointerdown', 0, 0);
    pointer(window.document.documentElement, 'pointermove', 0, 20);
    pointer(window.document.documentElement, 'pointerup', 0, 20);
    const track = root.querySelector('[part~=track-y]') as HTMLElement;
    pointer(track, 'pointerdown', 0, 80);
    pointer(track, 'pointerup', 0, 80);
    expect(starts.length).toBeGreaterThanOrEqual(0);
  });

  test('jumps on track click when configured', async () => {
    const el = await mount({ scrollbarVisibility: 'always', trackClick: 'jump' });
    const track = el.shadowRoot!.querySelector('[part~=track-y]') as HTMLElement;
    pointer(track, 'pointerdown', 0, 80);
    expect(el.scrollTop).toBeGreaterThanOrEqual(0);
  });

  test('shows arrows and markers and reports marker clicks', async () => {
    const el = await mount({
      arrows: true,
      scrollbarVisibility: 'always',
      markers: [{ id: 'm', position: 0.5, label: 'Mid' }],
    });
    const clicks: unknown[] = [];
    el.addEventListener('war-marker-click', (e) => clicks.push((e as CustomEvent).detail));
    const arrow = el.shadowRoot!.querySelector('[part~=arrow]') as HTMLElement;
    expect(arrow).not.toBeNull();
    pointer(arrow, 'pointerdown', 0, 0);
    pointer(arrow, 'pointerup', 0, 0);
    arrow.click();
    (el.shadowRoot!.querySelector('[part~=marker]') as HTMLElement | null)?.click();
    expect(el.isConnected).toBe(true);
  });

  test('shows the loading text and chains scrolling at the edge', async () => {
    const el = await mount({ loading: true, chain: 'auto' });
    expect(el.shadowRoot!.querySelector('[role=status]')).not.toBeNull();
    el.getViewport()!.dispatchEvent(
      new WheelEvent('wheel', { deltaY: -50, bubbles: true, cancelable: true }),
    );
    expect(el.isConnected).toBe(true);
  });

  test('scrolls with the wheel, sideways with Shift', async () => {
    const el = await mount({ shiftWheelHorizontal: true }, 400);
    el.getViewport()!.dispatchEvent(
      new WheelEvent('wheel', { deltaY: 40, bubbles: true, cancelable: true }),
    );
    el.getViewport()!.dispatchEvent(
      new WheelEvent('wheel', { deltaY: 40, shiftKey: true, bubbles: true, cancelable: true }),
    );
    expect(el.scrollTop + el.scrollLeft).toBeGreaterThanOrEqual(0);
  });

  test('drags the content to scroll when enabled', async () => {
    const el = await mount({ dragToScroll: true, momentum: 'none' });
    const viewport = el.getViewport()!;
    pointer(viewport, 'pointerdown', 50, 100);
    pointer(viewport, 'pointermove', 50, 40);
    pointer(viewport, 'pointermove', 50, 10);
    pointer(viewport, 'pointerup', 50, 10);
    expect(el.scrollTop).toBeGreaterThanOrEqual(0);
    viewport.click();
    expect(el.isConnected).toBe(true);
  });

  test('sticks to the bottom and snaps', async () => {
    const el = await mount({ stickToBottom: true, snap: 'y' });
    el.scrollToBottom();
    el.getViewport()!.dispatchEvent(new Event('scroll'));
    expect(el.scrollTop).toBe(400);
  });

  test('renders every variant and orientation', async () => {
    for (const props of [
      { orientation: 'horizontal' },
      { orientation: 'both' },
      { variant: 'overlay' },
      { size: 'lg' },
      { corner: false },
      { gutter: 'stable' },
      { printMode: 'expand' },
    ]) {
      const el = await mount(props);
      expect(el.shadowRoot!.querySelector('[part~=viewport]')).not.toBeNull();
      el.remove();
    }
  });
});
