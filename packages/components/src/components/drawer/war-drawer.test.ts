import { afterEach, describe, expect, it } from 'vitest';
import './war-drawer.js';
import type {
  WarDrawer,
  WarDrawerLifecycleDetail,
  WarDrawerOpenChangeDetail,
} from './war-drawer.js';

async function mount(attributes: Record<string, string> = {}) {
  const drawer = document.createElement('war-drawer');
  for (const [name, value] of Object.entries(attributes))
    drawer.setAttribute(name, value);
  drawer.innerHTML = '<p>Body</p>';
  document.body.append(drawer);
  await drawer.updateComplete;
  return drawer;
}

function log(drawer: WarDrawer) {
  const seen: string[] = [];
  for (const name of [
    'war-before-open',
    'war-before-close',
    'war-open-change',
    'war-after-open',
    'war-after-close',
  ])
    drawer.addEventListener(name, () => seen.push(name.slice(4)));
  return seen;
}

afterEach(() => document.body.replaceChildren());

describe('war-drawer', () => {
  it('runs the lifecycle in order and is idempotent', async () => {
    const drawer = await mount();
    const seen = log(drawer);
    expect((await drawer.show()).completed).toBe(true);
    expect((await drawer.show()).completed).toBe(false);
    await drawer.hide('save', 7);
    expect(seen).toEqual([
      'before-open',
      'open-change',
      'after-open',
      'before-close',
      'open-change',
      'after-close',
    ]);
    expect(await drawer.closed()).toEqual({ reason: 'save', result: 7 });
  });

  it('cancels through a before event and an async hook', async () => {
    const drawer = await mount();
    const veto = (event: Event) => event.preventDefault();
    drawer.addEventListener('war-before-open', veto);
    expect((await drawer.show()).cancelled).toBe(true);
    drawer.removeEventListener('war-before-open', veto);
    drawer.addEventListener('war-before-open', (event) =>
      (event as CustomEvent<WarDrawerLifecycleDetail>).detail.waitUntil?.(
        Promise.resolve(false),
      ),
    );
    expect((await drawer.show()).cancelled).toBe(true);
    expect(drawer.open).toBe(false);
  });

  it('only asks in controlled mode', async () => {
    const drawer = await mount({ controlled: '' });
    await drawer.show();
    expect(drawer.state).toBe('closed');
    drawer.addEventListener('war-open-change', (event) => {
      drawer.open = (
        event as CustomEvent<WarDrawerOpenChangeDetail>
      ).detail.open;
    });
    expect((await drawer.show()).completed).toBe(true);
    expect(drawer.state).toBe('open');
  });

  it('supersedes a transition when toggled quickly', async () => {
    const drawer = await mount();
    const first = drawer.toggle();
    const second = drawer.toggle();
    expect((await first).interrupted).toBe(true);
    expect((await second).completed).toBe(true);
    expect(drawer.state).toBe('closed');
  });

  it('opens by default once and reports no change', async () => {
    const drawer = document.createElement('war-drawer');
    drawer.defaultOpen = true;
    const seen = log(drawer);
    document.body.append(drawer);
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(seen).toEqual(['before-open', 'after-open']);
  });

  it('mirrors logical placements only', async () => {
    const drawer = await mount({ placement: 'start' });
    expect(drawer.resolvedPlacement).toBe('left');
    document.body.setAttribute('dir', 'rtl');
    expect(drawer.resolvedPlacement).toBe('right');
    drawer.placement = 'left';
    expect(drawer.resolvedPlacement).toBe('left');
    document.body.removeAttribute('dir');
  });

  it('keeps a permanent drawer docked', async () => {
    const drawer = await mount({ mode: 'permanent' });
    const seen = log(drawer);
    await drawer.toggle();
    expect(seen).toEqual([]);
    expect(
      drawer.shadowRoot?.querySelector('[role="navigation"]'),
    ).not.toBeNull();
  });

  it('settles promises when removed', async () => {
    const drawer = await mount();
    const opening = drawer.show();
    drawer.remove();
    expect((await opening).interrupted).toBe(true);
  });

  it('mounts template content lazily and destroys it on request', async () => {
    const drawer = await mount();
    drawer.innerHTML = '<template><input /></template>';
    expect(drawer.querySelector(':scope > input')).toBeNull();
    await drawer.show();
    const field = drawer.querySelector(':scope > input');
    expect(field).not.toBeNull();
    await drawer.hide();
    expect(drawer.querySelector(':scope > input')).toBe(field);
    drawer.destroyOnClose = true;
    await drawer.show();
    await drawer.hide();
    expect(drawer.querySelector(':scope > input')).toBeNull();
  });
});

describe('war-drawer resizing and scroll lock', () => {
  it('moves between snap points, clamps and reports them', async () => {
    const drawer = document.createElement('war-drawer');
    drawer.snapPoints = '25%, 50%, 90%';
    drawer.resizable = true;
    const seen: number[] = [];
    drawer.addEventListener('war-snap-change', (event) =>
      seen.push((event as CustomEvent<{ index: number }>).detail.index),
    );
    document.body.append(drawer);
    await drawer.updateComplete;
    drawer.snapTo(9);
    drawer.snapTo(1);
    expect(seen).toEqual([2, 1]);
    drawer.remove();
  });

  it('holds the page scroll until the last locking drawer closes', async () => {
    const make = () => {
      const drawer = document.createElement('war-drawer');
      drawer.scrollLock = true;
      drawer.animation = 'none';
      document.body.append(drawer);
      return drawer;
    };
    const [a, b] = [make(), make()];
    await a.show();
    await b.show();
    await a.hide();
    await a.updateComplete;
    expect(document.documentElement.style.overflow).toBe('hidden');
    await b.hide();
    await b.updateComplete;
    expect(document.documentElement.style.overflow).toBe('');
    a.remove();
    b.remove();
  });

  it('moves the previous sibling with content-behavior and restores it', async () => {
    const page = document.createElement('div');
    const drawer = document.createElement('war-drawer');
    drawer.mode = 'persistent';
    drawer.contentBehavior = 'shrink';
    drawer.animation = 'none';
    document.body.append(page, drawer);
    await drawer.show();
    await drawer.updateComplete;
    expect(page.style.marginRight).not.toBe('');
    drawer.remove();
    expect(page.getAttribute('style') ?? '').toBe('');
    page.remove();
  });

  it('picks the mode from modeMap and reports the change', async () => {
    const drawer = document.createElement('war-drawer');
    const seen: string[] = [];
    drawer.addEventListener('war-mode-change', (event) =>
      seen.push((event as CustomEvent<{ mode: string }>).detail.mode),
    );
    drawer.modeMap = { 0: 'persistent' };
    document.body.append(drawer);
    await drawer.updateComplete;
    expect(drawer.mode).toBe('persistent');
    expect(seen).toEqual(['persistent']);
    drawer.remove();
  });

  it('marks a drawer covered while a nested one is open', async () => {
    const parent = await mount({ animation: 'none' });
    const child = document.createElement('war-drawer');
    child.animation = 'none';
    parent.append(child);
    await parent.show();
    await child.show();
    expect(parent.hasAttribute('data-covered')).toBe(true);
    await child.hide();
    expect(parent.hasAttribute('data-covered')).toBe(false);
    parent.remove();
  });
});

describe('war-drawer gestures and hotkey', () => {
  async function swipe(attributes: Record<string, string>, by: number) {
    const drawer = await mount({ animation: 'none', ...attributes });
    await drawer.show();
    const panel = drawer.shadowRoot!.querySelector<HTMLElement>('.panel')!;
    Object.defineProperty(panel, 'offsetWidth', { value: 300 });
    const fire = (type: string, x: number) =>
      panel.dispatchEvent(
        new PointerEvent(type, {
          pointerId: 1,
          clientX: x,
          clientY: 10,
          bubbles: true,
          composed: true,
        }),
      );
    fire('pointerdown', 10);
    fire('pointermove', 10 + by);
    fire('pointerup', 10 + by);
    await drawer.updateComplete;
    return drawer;
  }

  it('closes when dragged past the threshold toward its edge', async () => {
    const drawer = await swipe({ 'swipe-to-close': '' }, 200);
    expect((await drawer.closed()).reason).toBe('swipe');
    drawer.remove();
  });

  it('stays open for a drag the other way', async () => {
    const drawer = await swipe({ 'swipe-to-close': '' }, -200);
    expect(drawer.open).toBe(true);
    drawer.remove();
  });

  it('toggles with the hotkey', async () => {
    const drawer = await mount({ animation: 'none', hotkey: 'alt+m' });
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'm', altKey: true }),
    );
    await drawer.updateComplete;
    expect(drawer.open).toBe(true);
    drawer.remove();
  });
});

describe('war-drawer Back, keyboard, direction and diagnostics', () => {
  it('DRAW-A04-F19 closes on Back and removes its own history entry', async () => {
    const drawer = await mount({ 'close-on-back': '' });
    const before = history.length;
    await drawer.show();
    expect(history.length).toBe(before + 1);
    history.back();
    await drawer.closed();
    expect(drawer.state).toBe('closed');
    const second = await mount({ 'close-on-back': '' });
    await second.show();
    const depth = history.length;
    await second.hide('button');
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(second.state).toBe('closed');
    expect(history.length).toBe(depth);
  });

  it('DRAW-A09-F20 publishes the visual viewport height when keyboard-aware', async () => {
    const drawer = await mount({ 'keyboard-aware': '' });
    expect(
      drawer.style.getPropertyValue('--war-visual-viewport-height'),
    ).toMatch(/px$/);
    drawer.keyboardAware = false;
    await drawer.updateComplete;
    expect(drawer.style.getPropertyValue('--war-visual-viewport-height')).toBe(
      '',
    );
  });

  it('DRAW-A10-F15 detects direction from the first strong character', async () => {
    const drawer = await mount({ dir: 'auto', heading: '123 שלום' });
    expect(drawer.detectDirection('  12, שלום')).toBe('rtl');
    expect(drawer.detectDirection('12 hello')).toBe('ltr');
    expect(drawer.detectDirection('123 !?')).toBeNull();
    await drawer.updateComplete;
    const seen: string[] = [];
    drawer.addEventListener('war-direction-change', (event) =>
      seen.push((event as CustomEvent<{ direction: string }>).detail.direction),
    );
    drawer.heading = 'Hello';
    await drawer.updateComplete;
    await drawer.updateComplete;
    expect(seen).toContain('ltr');
  });

  it('DRAW-A08-F21 reports each accessibility issue once', async () => {
    const drawer = document.createElement('war-drawer');
    const codes: string[] = [];
    drawer.addEventListener('war-a11y-warning', (event) =>
      codes.push((event as CustomEvent<{ code: string }>).detail.code),
    );
    drawer.setAttribute('no-close-button', '');
    drawer.setAttribute('no-escape-close', '');
    document.body.append(drawer);
    await drawer.updateComplete;
    drawer.requestUpdate();
    await drawer.updateComplete;
    expect(codes.sort()).toEqual([
      'WAR-DRAWER-A11Y-001',
      'WAR-DRAWER-A11Y-002',
    ]);
    drawer.heading = 'Named';
    await drawer.updateComplete;
    expect(drawer.a11yReport).toEqual(['WAR-DRAWER-A11Y-002']);
  });

  it('reports scrolledToEnd when the body is short', async () => {
    const drawer = await mount();
    expect(drawer.scrolledToEnd).toBe(true);
  });

  it('emits war-hydrated once a default-open drawer is open', async () => {
    const drawer = document.createElement('war-drawer');
    drawer.setAttribute('default-open', '');
    const seen: boolean[] = [];
    drawer.addEventListener('war-hydrated', (event) =>
      seen.push((event as CustomEvent<{ open: boolean }>).detail.open),
    );
    document.body.append(drawer);
    await drawer.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(seen).toEqual([true]);
  });

  it('keeps one shared host while service drawers exist', async () => {
    const ctor = customElements.get('war-drawer') as typeof WarDrawer;
    const a = ctor.create({ portalHost: 'shared' });
    const b = ctor.create({ portalHost: 'shared' });
    expect(ctor.hostCount()).toBe(1);
    await a.close();
    await a.closed;
    expect(ctor.hostCount()).toBe(1);
    await b.close();
    await b.closed;
    expect(ctor.hostCount()).toBe(0);
  });
});
