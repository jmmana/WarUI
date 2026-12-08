import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-window.js';
import './war-window-taskbar.js';
import type { WarWindow, WarWindowLifecycleDetail } from './war-window.js';
import { windows } from './window-manager.js';
import {
  confirmWindow,
  consoleWindow,
  promptWindow,
  settingsWindow,
  wizardWindow,
} from './window-patterns.js';
import {
  createWindowTheme,
  exportWindowTokens,
  windowPalette,
} from './window-theme.js';
import {
  registerWarWindow,
  windowAdapters,
  windowTestUtils,
} from './window-tools.js';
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

describe('war-window behaviours', () => {
  const button = (root: ParentNode, text: string) =>
    [...root.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === text,
    )!;

  it('asks before discarding dirty content', async () => {
    const element = await mount({ dirty: true });
    const closing = element.close('user');
    await element.updateComplete;
    button(element.shadowRoot!, 'Keep editing').click();
    expect(await closing).toBe(false);
    const again = element.close('user');
    await element.updateComplete;
    button(element.shadowRoot!, 'Discard').click();
    expect(await again).toBe(true);
  });

  it('runs async guards and combines closing many', async () => {
    const element = await mount();
    element.beforeClose = () => Promise.resolve(false);
    expect(await element.close()).toBe(false);
    element.beforeClose = null;
    element.dirty = true;
    expect(await windows.closeAll()).toBe(false);
    expect(await windows.closeAll(() => true)).toBe(true);
  });

  it('closes notifications after the timeout, not while hovered', async () => {
    vi.useFakeTimers();
    const element = await mount({ timeout: 100 });
    element.dispatchEvent(new PointerEvent('pointerenter'));
    await vi.advanceTimersByTimeAsync(200);
    expect(element.open).toBe(true);
    element.dispatchEvent(new PointerEvent('pointerleave'));
    await vi.advanceTimersByTimeAsync(150);
    expect(element.open).toBe(false);
    vi.useRealTimers();
  });

  it('undoes moves, runs shortcuts and ignores typing', async () => {
    const element = await mount({ history: true, x: '10', y: '10' }, '<input>');
    element.moveTo(80, 90);
    expect(element.undo()).toBe(true);
    expect(element.getBounds().x).toBe(10);
    element.redo();
    expect(element.getBounds().x).toBe(80);
    press(element.querySelector('input')!, 'm', { altKey: true });
    expect(element.windowState).toBe('normal');
    press(element, 'm', { altKey: true });
    expect(element.windowState).toBe('minimized');
    expect(element.getStats()['shortcut-minimize']).toBe(1);
  });

  it('reflects the address and refuses foreign frames', async () => {
    const element = await mount({ syncUrl: 'help' });
    expect(location.hash).toBe('#window=help');
    await element.close();
    expect(location.hash).toBe('');
    const framed = await mount({ src: 'https://evil.example/' });
    await framed.updateComplete;
    expect(framed.shadowRoot!.querySelector('iframe')).toBeNull();
  });

  it('queues dialogs and returns their results', async () => {
    const first = confirmWindow('One?');
    const second = promptWindow('Two?', { value: 'x' });
    await vi.waitFor(() =>
      expect(document.querySelectorAll('war-window').length).toBe(1),
    );
    button(document.body, 'OK').click();
    expect(await first).toBe(true);
    await vi.waitFor(() =>
      expect(document.querySelector('war-window input')).toBeTruthy(),
    );
    button(document.body, 'OK').click();
    expect(await second).toBe('x');
  });

  it('builds wizard, console and settings patterns', () => {
    const finish = vi.fn();
    const wizard = wizardWindow({
      steps: [
        { title: 'a', content: new Text('a'), validate: () => true },
        { title: 'b', content: new Text('b') },
      ],
      onFinish: finish,
    });
    button(wizard, 'Next').click();
    button(wizard, 'Finish').click();
    expect(finish).toHaveBeenCalled();
    const log = consoleWindow();
    log.write('hello');
    log.write('bye');
    const search = log.querySelector('input')!;
    search.value = 'by';
    search.dispatchEvent(new Event('input'));
    expect(log.querySelector('pre')!.textContent).toBe('bye');
    const apply = vi.fn();
    const settings = settingsWindow({
      panels: [
        { title: 'A', fields: [{ name: 'n', label: 'N', value: false }] },
      ],
      onApply: apply,
    });
    settings.querySelector<HTMLInputElement>('[type=checkbox]')!.click();
    button(settings, 'Apply').click();
    expect(apply).toHaveBeenCalledWith({ n: true });
  });
});

describe('war-window accessibility, theming and locale', () => {
  it('describes itself and what changed, in the locale', async () => {
    const element = await mount({ heading: 'Log', x: '10', y: '20' });
    expect(element.describe()).toContain('Position 10 px, 20 px');
    element.describeChanges();
    element.moveTo(40, 20);
    expect(element.describeChanges()).toBe('Moved by 30 px, 0 px');
    element.numberingSystem = 'arab';
    expect(element.formatNumber(12)).toBe('١٢');
    expect(element.plural(1, { one: '{count} file', other: 'x' })).toContain(
      'file',
    );
    element.messages = { windowClose: 'Dismiss' };
    expect(element.text('windowClose')).toBe('Dismiss');
    element.pseudoLocale = true;
    expect(element.text('windowClose')).toContain('⟦');
    expect(element.keymap.some((k) => k.keys === 'Alt+w')).toBe(true);
  });

  it('mirrors position and arrows right-to-left', async () => {
    const element = await mount({ keyboardMove: true });
    element.setAttribute('dir', 'rtl');
    element.moveTo(30, 30);
    expect(element.style.right).toBe('30px');
    press(element, 'm', { ctrlKey: true });
    press(element, 'ArrowLeft');
    expect(element.getBounds().x).toBe(40);
  });

  it('builds a readable brand theme and palettes', () => {
    const theme = createWindowTheme({ color: ['#', '003366'].join('') });
    expect(theme.contrast).toBeGreaterThan(4.5);
    expect(new Set(windowPalette('categorical', 5)).size).toBe(5);
    expect(exportWindowTokens(document.body)).toContain('--war-window-radius');
  });
});

describe('war-window performance and tooling', () => {
  it('creates no chrome until first opened', async () => {
    const element = await mount({ open: false });
    expect(element.shadowRoot!.querySelector('header')).toBeNull();
    await element.show();
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('header')).toBeTruthy();
  });

  it('holds updates, keeps an event log and fakes the clock', async () => {
    const element = await mount({
      open: false,
      testHooks: true,
      clock: () => new Date(0),
    });
    await element.show();
    expect(element.openedAt!.getTime()).toBe(0);
    expect(element.eventLog.map((e) => e.type)).toContain('war-open');
    await element.updateComplete;
    element.holdUpdates();
    element.heading = 'Later';
    await new Promise((resolve) => setTimeout(resolve));
    expect(element.shadowRoot!.textContent).not.toContain('Later');
    element.releaseUpdates();
    await element.updateComplete;
    expect(element.shadowRoot!.textContent).toContain('Later');
    expect(element.diagnostics().renders).toBeGreaterThan(0);
  });

  it('adapts models, registers a prefix and drives interactions', async () => {
    const box = { x: 1, y: 2, width: 3, height: 4 };
    expect(
      windowAdapters.rect.toBounds(windowAdapters.rect.fromBounds(box)),
    ).toEqual(box);
    expect(registerWarWindow('acme')).toBe('acme-window');
    expect(customElements.get('acme-window')).toBeTruthy();
    const element = await mount({ x: '10', y: '10' });
    windowTestUtils.drag(element, 5, 5);
    expect(windowTestUtils.read(element)).toMatchObject({ x: 15, y: 15 });
  });

  it('leaves nothing registered after many cycles', () => {
    const before = windows.getWindows().length;
    for (let i = 0; i < 200; i++) {
      const element = document.createElement('war-window');
      document.body.append(element);
      element.remove();
    }
    expect(windows.getWindows().length).toBe(before);
  });
});
