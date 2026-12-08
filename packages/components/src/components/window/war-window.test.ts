import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-window.js';
import './war-window-taskbar.js';
import type { WarWindow, WarWindowLifecycleDetail } from './war-window.js';
import { windows } from './window-manager.js';
import {
  contain,
  resizeBounds,
  snapMove,
  tileBounds,
  zoneAt,
} from './window-geometry.js';

async function mount(props: Partial<WarWindow> = {}, html = '<p>Body</p>') {
  const window_ = document.createElement('war-window');
  Object.assign(window_, { open: true, ...props });
  window_.innerHTML = html;
  document.body.append(window_);
  await window_.updateComplete;
  return window_;
}

const press = (target: Element, key: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, ...init }),
  );

afterEach(() => {
  document.body.replaceChildren();
  windows.maxWindows = 0;
  localStorage.clear();
});

describe('window geometry', () => {
  const limits = {
    minWidth: 100,
    minHeight: 50,
    maxWidth: 500,
    maxHeight: 400,
  };
  const area = { width: 800, height: 600 };

  it('applies limits and containment', () => {
    expect(
      contain({ x: -50, y: 900, width: 20, height: 999 }, area, limits),
    ).toEqual({ x: 0, y: 200, width: 100, height: 400 });
    expect(
      contain({ x: 790, y: 0, width: 200, height: 100 }, area, limits, 40).x,
    ).toBe(760);
  });

  it('resizes from a corner and keeps the aspect ratio', () => {
    const start = { x: 100, y: 100, width: 200, height: 100 };
    expect(resizeBounds(start, 'nw', -20, -10, limits)).toEqual({
      x: 80,
      y: 90,
      width: 220,
      height: 110,
    });
    expect(resizeBounds(start, 'e', 100, 0, limits, 2).height).toBe(150);
  });

  it('finds snap zones, guides and tiles', () => {
    expect(zoneAt(2, 2, area, 10, ['top-left'])).toBe('top-left');
    expect(zoneAt(2, 300, area, 10, ['right'])).toBeNull();
    const other = { x: 300, y: 0, width: 100, height: 100 };
    const snapped = snapMove(
      { x: 196, y: 200, width: 100, height: 50 },
      [other],
      0,
      8,
    );
    expect(snapped.bounds.x).toBe(200);
    expect(snapped.guides).toEqual([{ axis: 'x', at: 300 }]);
    expect(tileBounds(3, area)[2]).toEqual({
      x: 0,
      y: 300,
      width: 800,
      height: 300,
    });
  });
});

describe('war-window', () => {
  it('opens, closes and lets a listener cancel', async () => {
    const element = await mount({ heading: 'Tools' });
    expect(element.hasAttribute('data-shown')).toBe(true);
    element.addEventListener('war-before-close', (e) => e.preventDefault(), {
      once: true,
    });
    expect(await element.close()).toBe(false);
    expect(element.open).toBe(true);
    expect(await element.close()).toBe(true);
    expect(element.hasAttribute('data-shown')).toBe(false);
  });

  it('keeps limits, ignores bad input and marks the cause', async () => {
    const element = await mount({ x: '10', y: '10', width: '200' });
    const move = vi.fn();
    element.addEventListener('war-move', (e) => {
      move((e as CustomEvent<{ cause: string }>).detail.cause);
    });
    element.moveTo(Number.NaN, 40);
    expect(element.getBounds()).toMatchObject({ x: 10, y: 40 });
    element.resizeTo(10, 10);
    expect(element.getBounds()).toMatchObject({ width: 160, height: 80 });
    expect(move).toHaveBeenCalledWith('programmatic');
  });

  it('restores bounds after maximizing and minimizing', async () => {
    const element = await mount({ x: '10', y: '20' });
    const before = element.getBounds();
    element.maximize();
    expect(element.style.width).toBe(`${window.innerWidth}px`);
    element.minimize();
    element.restore();
    expect(element.getBounds()).toEqual(before);
  });

  it('only requests changes in controlled mode', async () => {
    const element = await mount({ controlled: true });
    const asked = vi.fn();
    element.addEventListener('war-change-request', asked);
    expect(await element.close('user')).toBe(false);
    element.maximize('user');
    expect(asked).toHaveBeenCalledTimes(2);
    expect(element.windowState).toBe('normal');
    element.open = false;
    await element.updateComplete;
    expect(element.hasAttribute('data-shown')).toBe(false);
  });

  it('loads lazily, reports errors, retries and unloads', async () => {
    const element = await mount(
      { open: false, unload: true },
      '<template><b>late</b></template>',
    );
    let fail = true;
    element.addEventListener('war-content-load', (e) =>
      (e as CustomEvent<WarWindowLifecycleDetail>).detail.waitUntil?.(
        fail ? Promise.reject(new Error('x')) : Promise.resolve(),
      ),
    );
    expect(element.querySelector('b')).toBeNull();
    await element.show();
    await vi.waitFor(() =>
      expect(element.shadowRoot?.querySelector('[role=alert]')).toBeTruthy(),
    );
    fail = false;
    element.retry();
    await vi.waitFor(() =>
      expect(element.shadowRoot?.querySelector('.status')).toBeNull(),
    );
    await element.close();
    expect(element.querySelector('b')).toBeNull();
  });

  it('moves with the keyboard and cancels with Escape', async () => {
    const element = await mount({ x: '50', y: '50', keyboardMove: true });
    press(element, 'm', { ctrlKey: true });
    press(element, 'ArrowRight', { shiftKey: true });
    expect(element.getBounds().x).toBe(100);
    press(element, 'Escape');
    expect(element.getBounds().x).toBe(50);
  });

  it('drags by the title bar and snaps to a half', async () => {
    const element = await mount({ x: '100', y: '100', snap: true });
    const header = element.shadowRoot!.querySelector('header')!;
    const at = (type: string, x: number, y: number) =>
      new PointerEvent(type, {
        clientX: x,
        clientY: y,
        bubbles: true,
        composed: true,
      });
    header.dispatchEvent(at('pointerdown', 200, 120));
    document.dispatchEvent(at('pointermove', 2, 300));
    document.dispatchEvent(at('pointerup', 2, 300));
    expect(element.getBounds()).toMatchObject({
      x: 0,
      y: 0,
      width: Math.floor(window.innerWidth / 2),
    });
  });

  it('remembers the layout and resets it', async () => {
    const first = await mount({ persistKey: 'k', x: '10', y: '10' });
    first.moveTo(70, 80);
    first.remove();
    const second = await mount({ persistKey: 'k', x: '10', y: '10' });
    expect(second.getBounds()).toMatchObject({ x: 70, y: 80 });
    second.resetLayout();
    expect(second.getBounds()).toMatchObject({ x: 10, y: 10 });
  });

  it('stacks by layer, links parents and keeps singletons', async () => {
    const parent = await mount({ id: 'p', alwaysOnTop: false });
    const top = await mount({ id: 't', alwaysOnTop: true });
    const child = await mount({ id: 'c', parentId: 'p', modal: true });
    expect(parent.inert).toBe(true);
    expect(Number(top.style.zIndex)).toBeGreaterThan(
      Number(child.style.zIndex),
    );
    await parent.close();
    expect(child.open).toBe(false);
    const one = await mount({ singleton: 'help' });
    const two = await mount({ singleton: 'help' });
    expect([one.open, two.open]).toEqual([true, false]);
  });

  it('limits windows, tiles, undoes and saves a workspace', async () => {
    const a = await mount({ id: 'a', x: '10', y: '10' });
    const b = await mount({ id: 'b' });
    const saved = windows.saveWorkspace();
    windows.tile();
    expect(a.getBounds().x).toBe(0);
    windows.undoArrange();
    expect(a.getBounds().x).toBe(10);
    b.minimize();
    expect(windows.loadWorkspace(saved)).toBe(true);
    await b.updateComplete;
    expect(b.windowState).toBe('normal');
    expect(windows.loadWorkspace({ version: 9, windows: [] })).toBe(false);
    windows.maxWindows = 2;
    await mount({ id: 'c' });
    expect(a.open).toBe(false);
  });

  it('groups windows into tabs and detaches one', async () => {
    const a = await mount({ id: 'a', group: 'g' });
    const b = await mount({ id: 'b', group: 'g' });
    expect(a.hasAttribute('data-tab-hidden')).toBe(true);
    a.select();
    expect(b.hasAttribute('data-tab-hidden')).toBe(true);
    a.detach();
    expect(b.hasAttribute('data-tab-hidden')).toBe(false);
  });

  it('lists windows in the taskbar and switches between them', async () => {
    const bar = document.createElement('war-window-taskbar');
    bar.switcher = true;
    document.body.append(bar);
    const a = await mount({ heading: 'A' });
    await mount({ heading: 'B' });
    a.minimize();
    await bar.updateComplete;
    const entries =
      bar.shadowRoot!.querySelectorAll<HTMLElement>('[part=entry]');
    expect(entries.length).toBe(2);
    entries[0]!.click();
    expect(a.windowState).toBe('normal');
    bar.cycle();
    bar.choose();
    expect(a.active).toBe(false);
  });
});
