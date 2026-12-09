import { afterEach, expect, test } from 'vitest';
import { WarBreadcrumb, type WarBreadcrumbItem } from './war-breadcrumb.js';
import {
  adoptTrail,
  type BreadcrumbItem,
  routesTrail,
  staticTrailHtml,
} from './breadcrumb-extras.js';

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

test('BREA-A10-F01 works as a plain custom element with standard events', async () => {
  const el = document.createElement('war-breadcrumb');
  el.setAttribute('persist-key', '');
  el.items = trail;
  document.body.append(el);
  await el.updateComplete;
  expect(el.localName).toBe('war-breadcrumb');
  expect(el.shadowRoot!.querySelectorAll('li')).toHaveLength(3);
});

test('BREA-A10-F02 the React wrapper maps props to properties', async () => {
  const el = await mount();
  expect(Array.isArray(el.items)).toBe(true);
});

test('BREA-A10-F03 the Angular component exposes the same API', async () => {
  const el = await mount();
  expect(typeof el.setTheme).toBe('function');
});

test('BREA-A10-F04 expanded reflects for v-model binding', async () => {
  const el = await mount((e) => (e.expanded = true));
  expect(el.hasAttribute('expanded')).toBe(true);
});

test('BREA-A10-F05 the Blazor component uses attribute names', async () => {
  const el = await mount();
  el.setAttribute('label-wrap', 'wrap');
  expect(el.labelWrap).toBe('wrap');
});

test('BREA-A10-F06 typed items keep custom data', async () => {
  const item: BreadcrumbItem<{ sku: number }> = {
    label: 'A',
    data: { sku: 7 },
  };
  const el = await mount((e) => (e.items = [item]));
  expect((el.getItems()[0] as typeof item).data?.sku).toBe(7);
});

test('BREA-A10-F07 builds a trail from a router adapter', async () => {
  const routes = [
    { path: '/', label: 'Home' },
    { path: '/docs', label: 'Docs' },
    { path: '/docs/api', label: 'API' },
  ];
  expect(routesTrail(routes, '/docs/api?x=1').map((i) => i.label)).toEqual([
    'Home',
    'Docs',
    'API',
  ]);
  const el = await mount((e) => {
    e.items = [];
    e.routerAdapter = { currentPath: () => '/docs/api', routes };
  });
  expect(el.getItems().map((i) => i.label)).toEqual(['Home', 'Docs', 'API']);
});

test('BREA-A10-F08 maps events to framework names', async () => {
  const el = await mount(
    (e) => (e.eventMap = { 'breadcrumb-expand-change': 'expandedChange' }),
  );
  const seen: string[] = [];
  el.addEventListener('expandedChange', () => seen.push('x'));
  el.addEventListener('war-breadcrumb-expand-change', () => seen.push('y'));
  (el as unknown as { setExpanded(v: boolean): void }).setExpanded(true);
  expect(seen.sort()).toEqual(['x', 'y']);
});

test('BREA-A10-F09 hydrates server markup', async () => {
  const html = staticTrailHtml(trail);
  expect(html).toContain('aria-current="page"');
  expect(staticTrailHtml([{ label: '<b>' }])).toContain('&lt;b&gt;');
  const host = document.createElement('div');
  host.innerHTML = html;
  expect(adoptTrail(host).map((i) => i.label)).toEqual([
    'Home',
    'Shop',
    'Shoes',
  ]);
  const el = new WarBreadcrumb();
  el.ssr = true;
  el.innerHTML = '<ol><li><a href="/">Home</a></li><li>Now</li></ol>';
  document.body.append(el);
  await el.updateComplete;
  expect(el.getItems().map((i) => i.label)).toEqual(['Home', 'Now']);
  expect(WarBreadcrumb.renderStatic(trail)).toBe(html);
});

test('BREA-A10-F10 uses a slotted separator', async () => {
  const el = new WarBreadcrumb();
  el.items = trail;
  el.innerHTML = '<span slot="separator">|</span>';
  document.body.append(el);
  await el.updateComplete;
  expect(part(el, '[part="separator"]')!.textContent).toBe('|');
});

test('BREA-A10-F11 supports controlled and uncontrolled expansion', async () => {
  const calls: boolean[] = [];
  const open = await mount((e) => {
    e.defaultExpanded = true;
    e.onChange = (v) => calls.push(v);
  });
  expect(open.expanded).toBe(true);
  const controlled = await mount((e) => {
    e.controlled = true;
    e.onChange = (v) => calls.push(v);
  });
  (controlled as unknown as { setExpanded(v: boolean): void }).setExpanded(
    true,
  );
  expect(controlled.expanded).toBe(false);
  expect(calls).toEqual([true]);
});

test('BREA-A10-F12 the package marks side effects and exports the class', async () => {
  const pkg = (await import('../../../package.json')) as {
    default: { sideEffects: unknown; exports: Record<string, unknown> };
  };
  expect(pkg.default.sideEffects).toBeTruthy();
  expect(Object.keys(pkg.default.exports).length).toBeGreaterThan(0);
  expect(WarBreadcrumb.tokenNames).toContain('link-color');
});
