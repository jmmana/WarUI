import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';
import { dashboardParts } from './dashboard-parts.js';
import { getDashboardStylesheet } from './dashboard-stylesheet.js';
import { getLayeredCss } from './features/styling.js';

afterEach(() => document.body.replaceChildren());

async function make(
  setup: (el: WarDashboardLayout) => void = () => {},
  inner = '',
) {
  const el = document.createElement(
    'war-dashboard-layout',
  ) as WarDashboardLayout;
  el.containerWidth = 1200;
  el.items = [{ id: 'a', x: 0, y: 0, w: 4, h: 2, title: 'A' }];
  el.innerHTML = inner;
  el.editable = true;
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  await el.updateComplete;
  return el;
}

const part = (el: WarDashboardLayout, name: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;

const down = (node: Element) =>
  node.dispatchEvent(
    new PointerEvent('pointerdown', {
      button: 0,
      bubbles: true,
      composed: true,
    }),
  );

describe('war-dashboard-layout hooks', () => {
  it('gives every listed part its class and the classes of partClass', async () => {
    const el = await make((d) => (d.partClass = { tile: 'mine other' }));
    for (const node of el.shadowRoot!.querySelectorAll('[part]')) {
      const name = node.getAttribute('part')!;
      expect(dashboardParts).toHaveProperty(name);
      expect(node.getAttribute('data-part')).toBe(name);
      expect(node.classList).toContain(`war-dash__${name}`);
    }
    expect(part(el, 'tile').className).toContain('mine other');
    expect(part(el, 'handle').classList).toContain('war-dash__handle--se');
    el.partClass = 'all';
    await el.updateComplete;
    expect(part(el, 'title').classList).toContain('all');
  });

  it('drags from a header only on a data-drag-handle', async () => {
    const el = await make();
    const started: unknown[] = [];
    el.addEventListener('war-drag-start', (e) => started.push(e));
    const text = part(el, 'header').appendChild(document.createElement('i'));
    down(text);
    expect(started).toHaveLength(0);
    text.setAttribute('data-drag-handle', '');
    down(text);
    expect(started).toHaveLength(1);
  });

  it('takes away only the classes partClass added before', async () => {
    const el = await make((d) => (d.partClass = { title: 'old title' }));
    el.partClass = { title: 'fresh' };
    await el.updateComplete;
    const title = part(el, 'title').classList;
    expect(title).toContain('fresh');
    expect(title).toContain('title');
    expect(title).not.toContain('old');
  });

  it('names the panel after a custom header and gives the name back', async () => {
    const el = await make(
      () => {},
      '<div slot="header-a" data-drag-handle><b data-title>Sales</b></div>',
    );
    const tile = part(el, 'tile');
    const slot = el.shadowRoot!.querySelector('slot[name="header-a"]')!;
    const change = () => slot.dispatchEvent(new Event('slotchange'));
    change();
    await vi.waitFor(() =>
      expect(tile.getAttribute('aria-label')).toBe('Sales'),
    );
    el.querySelector('[data-title]')!.removeAttribute('data-title');
    change();
    await vi.waitFor(() =>
      expect(tile.getAttribute('aria-labelledby')).toBe('t-a'),
    );
    expect(tile.hasAttribute('aria-label')).toBe(false);
  });

  it('keeps the name of an edge handle like the title', async () => {
    const el = await make((d) => (d.resizeHandles = ['e']));
    const name = () =>
      el
        .shadowRoot!.querySelector('.handle[data-edge]')
        ?.getAttribute('aria-label');
    await vi.waitFor(() => expect(name()).toContain('A'));
    el.items = [{ ...el.items[0]!, title: 'Sales' }];
    await el.updateComplete;
    expect(name()).toContain('Sales');
    el.resizeHandles = undefined;
    await el.updateComplete;
    expect(name()).toBeUndefined();
  });

  it('sorts rules into the four layers in order', () => {
    const rules = [
      '.tile { x: 2; }',
      '.tile:hover { x: 3; }',
      'button { x: 4; }',
    ];
    const css = getLayeredCss([':host { x: 1; }', ...rules], 'brand');
    expect(css.split('\n')[0]).toBe(
      '@layer brand.reset, brand.base, brand.theme, brand.state;',
    );
    expect(css).toContain('@layer brand.reset {button { x: 4; }}');
    expect(css).toContain('@layer brand.base {.tile { x: 2; }}');
    expect(css).toContain('@layer brand.theme {:host { x: 1; }}');
    expect(css).toContain('@layer brand.state {.tile:hover { x: 3; }}');
  });

  it('moves the built-in styles into a nonce style tag or a file', async () => {
    const el = await make((d) => {
      d.styleInjection = 'style-tag';
      d.styleNonce = 'n1';
    });
    const style = el.shadowRoot!.querySelector('style')!;
    expect(style.nonce).toBe('n1');
    expect(style.textContent).toContain('.tile');
    el.styleInjection = 'none';
    el.styleHref = '/dashboard.css';
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('link')!.getAttribute('href')).toBe(
      '/dashboard.css',
    );
    el.styleInjection = 'adopted';
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('link')).toBeNull();
  });

  it('gives the built-in styles as one file', () => {
    expect(getDashboardStylesheet()).toContain('.placeholder');
  });
});
