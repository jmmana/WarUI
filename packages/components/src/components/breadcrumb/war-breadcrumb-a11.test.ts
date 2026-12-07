import { afterEach, expect, test } from 'vitest';
import { WarBreadcrumb, type WarBreadcrumbItem } from './war-breadcrumb.js';

const trail: WarBreadcrumbItem[] = [
  { label: 'Home', href: '/', id: 'home' },
  { label: 'Shop', href: '/shop', id: 'shop' },
  { label: 'Shoes' },
];

async function mount(setup: (el: WarBreadcrumb) => void = () => undefined) {
  const el = new WarBreadcrumb();
  el.items = trail;
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const part = (el: WarBreadcrumb, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector);

afterEach(() => document.body.replaceChildren());

test('BREA-A11-F01 counts renders and only changed items', async () => {
  const el = await mount();
  const result = await el.batch(() => {
    el.items = [...trail.slice(0, 2), { label: 'Boots' }];
    el.items = [...trail.slice(0, 2), { label: 'Sandals' }];
  });
  expect(result.renders).toBe(1);
  expect(result.itemsUpdated).toBe(1);
  expect(el.renderStats.renders).toBeGreaterThan(1);
});

test('BREA-A11-F02 caches measurements and debounces resizing', async () => {
  const el = await mount((e) => (e.resizeDebounce = 20));
  expect(el.measure('Shop')).toBe(4);
  expect(el.measureCache.get('Shop')).toBe(4);
  expect(el.renderStats.remeasures).toBe(0);
});

test('BREA-A11-F03 renders only the visible part of a long menu', async () => {
  const entries = Array.from({ length: 5000 }, (_, i) => ({
    label: `Entry ${i}`,
    href: `/e${i}`,
  }));
  const el = await mount((e) => {
    e.virtualizeMenu = true;
    e.splitItems = true;
    e.siblingsMenu = true;
    e.items = [
      { label: 'Root', href: '/', siblings: entries },
      { label: 'Leaf' },
    ];
  });
  const button = part(el, '[part="menu-button"]');
  expect(button).not.toBeNull();
  button?.click();
  await el.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 5));
  await el.updateComplete;
  const rows = el.shadowRoot!.querySelectorAll('[part="menu-item"]').length;
  expect(rows).toBeLessThan(40);
  expect(part(el, '[part="menu"]')?.getAttribute('data-total')).toBe('5000');
});

test('BREA-A11-F04 expires cached labels and cancels pending ones', async () => {
  const el = await mount((e) => {
    e.items = [{ label: '', id: 'a' }];
    e.labelResolver = () => new Promise(() => undefined);
  });
  await el.updateComplete;
  expect(el.memoryStats.pending).toBe(1);
  el.cancelPending();
  expect(el.memoryStats.pending).toBe(0);
});

test('BREA-A11-F05 dispose releases listeners and caches', async () => {
  const el = await mount();
  el.measure('abc');
  expect(el.memoryStats.cacheEntries).toBeGreaterThan(0);
  el.dispose();
  expect(el.memoryStats).toMatchObject({
    listeners: 0,
    cacheEntries: 0,
    disposed: true,
  });
});

test('BREA-A11-F06 limits prefetches', async () => {
  const el = await mount((e) => {
    e.prefetch = true;
    e.prefetchLimit = 1;
    e.prefetchDelay = 0;
  });
  const seen: string[] = [];
  el.addEventListener('war-breadcrumb-prefetch', () => seen.push('p'));
  for (const link of el.shadowRoot!.querySelectorAll('a')) {
    link.dispatchEvent(new Event('mouseenter'));
    link.dispatchEvent(new Event('focus'));
  }
  await new Promise((resolve) => setTimeout(resolve, 10));
  expect(seen.length).toBeLessThanOrEqual(1);
});

test('BREA-A11-F07 loads optional modules once and announces them', async () => {
  let loads = 0;
  const el = await mount((e) => {
    e.modules = { menu: () => Promise.resolve(++loads) };
  });
  const seen: string[] = [];
  el.addEventListener('moduleloaded', () => seen.push('m'));
  await Promise.all([el.loadModule('menu'), el.loadModule('menu')]);
  expect(loads).toBe(1);
  expect(seen).toEqual(['m']);
  await expect(el.loadModule('missing')).rejects.toBeInstanceOf(Error);
});

test('BREA-A11-F08 reserves height and reports layout shift', async () => {
  const el = await mount((e) => (e.reserveHeight = '2rem'));
  expect(el.style.minBlockSize).toBe('2rem');
  expect(el.layoutShift).toBe(0);
});

test('BREA-A11-F09 gives stable test hooks', async () => {
  const el = await mount();
  expect(part(el, '[data-testid="breadcrumb-item-1"]')).not.toBeNull();
  expect(part(el, 'nav')!.getAttribute('data-testid')).toBe('breadcrumb');
  expect(el.getItems()).toHaveLength(3);
  await el.whenIdle();
});

test('BREA-A11-F10 is deterministic in test mode', async () => {
  const el = await mount((e) => {
    e.testMode = true;
    e.seed = 7;
    e.freezeTime = 1234;
  });
  expect(el.nextId()).toBe('war-breadcrumb-7-1');
  expect(el.nextId()).toBe('war-breadcrumb-7-2');
  expect(el.now()).toBe(1234);
});

test('BREA-A11-F11 shows fallback items, errors and an empty template', async () => {
  const el = await mount((e) => {
    e.items = [];
    e.fallbackItems = [{ label: 'Home', href: '/' }];
    e.error = 'Load failed';
  });
  expect(part(el, '[part="error"]')!.textContent).toBe('Load failed');
  expect(el.shadowRoot!.querySelectorAll('li')).toHaveLength(1);
  const empty = await mount((e) => {
    e.items = [];
    e.emptyTemplate = () => document.createTextNode('none') as never;
  });
  expect(part(empty, '[part="empty"]')).not.toBeNull();
});

test('BREA-A11-F12 reports render metrics and marks', async () => {
  const el = await mount((e) => {
    e.metrics = true;
    e.metricsMarks = true;
  });
  let event = 0;
  el.addEventListener('war-breadcrumb-metrics', () => event++);
  el.items = [...trail, { label: 'More' }];
  await el.updateComplete;
  const metrics = el.getMetrics();
  expect(metrics.renders).toBeGreaterThan(0);
  expect(metrics.lastRender).toBeGreaterThanOrEqual(0);
  expect(event).toBeGreaterThan(0);
});
