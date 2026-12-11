import { afterEach, describe, expect, it } from 'vitest';
import './war-mega-menu.js';
import {
  megaApplyExternal,
  megaBinding,
  megaBottomBarSplit,
  megaFromRows,
  megaHydrationKey,
  megaHydrationMatches,
  megaLazy,
  megaPlainHtml,
  megaRegisterAs,
  megaSafeInsets,
  megaTestUtils,
  megaToRows,
} from './mega-menu-extras.js';
import {
  megaAllowed,
  megaInTriangle,
  megaInWindow,
  megaOrderByUse,
  megaSearchLinks,
  megaText,
  megaTypeAhead,
  megaVisibleItems,
  type WarMegaMenuItem,
} from './mega-menu-model.js';

const items: WarMegaMenuItem[] = [
  { id: 'home', label: 'Home', href: '/' },
  {
    id: 'products',
    label: { en: 'Products', es: 'Productos' },
    sections: [
      {
        heading: 'Cloud',
        links: [
          { label: 'Servers', href: '/s', description: 'Virtual machines' },
          { label: 'Keys', href: '/k', roles: ['admin'] },
        ],
      },
    ],
  },
];

afterEach(() => document.body.replaceChildren());

describe('mega menu model', () => {
  it('reads labels in the language and checks roles', () => {
    expect(megaText({ en: 'A', es: 'B' }, 'es-MX')).toBe('B');
    expect(megaText({ en: 'A' }, 'fr')).toBe('A');
    expect(megaAllowed(undefined, [])).toBe(true);
    expect(megaAllowed(['admin'], ['user'])).toBe(false);
    const links = (roles: string[]) =>
      megaVisibleItems(items, roles)[1]!.sections![0]!.links.length;
    expect(links([])).toBe(1);
    expect(links(['admin'])).toBe(2);
  });

  it('handles windows, triangles, search, type-ahead and usage order', () => {
    const now = Date.parse('2027-03-15');
    expect(megaInWindow(now, '2027-03-01', '2027-04-01')).toBe(true);
    expect(megaInWindow(now, '2027-04-01', undefined)).toBe(false);
    const a = { x: 0, y: 0 };
    const b = { x: 10, y: 0 };
    const c = { x: 0, y: 10 };
    expect(megaInTriangle({ x: 2, y: 2 }, a, b, c)).toBe(true);
    expect(megaInTriangle({ x: 9, y: 9 }, a, b, c)).toBe(false);
    expect(megaSearchLinks(items, 'virtual', 'en')).toHaveLength(1);
    expect(megaSearchLinks(items, '', 'en')).toEqual([]);
    expect(megaTypeAhead(['Alpha', 'Beta', 'Bravo'], 'b', 0)).toBe(1);
    expect(megaTypeAhead(['Alpha', 'Beta', 'Bravo'], 'b', 1)).toBe(2);
    expect(megaOrderByUse(items, { products: 3 }).map((i) => i.id)).toEqual([
      'products',
      'home',
    ]);
  });
});

describe('war-mega-menu', () => {
  it('opens, closes and reports the state', async () => {
    const menu = document.createElement('war-mega-menu');
    menu.items = items;
    document.body.append(menu);
    await menu.updateComplete;
    expect(menu.open('products')).toBe(true);
    await menu.updateComplete;
    expect(menu.value).toBe('products');
    expect(menu.shadowRoot!.querySelector('.panel')).not.toBeNull();
    expect(menu.open('home')).toBe(false);
    menu.pin('products');
    menu.closePanel('outside');
    expect(menu.value).toBe('products');
    menu.unpin('products');
    menu.closePanel('api');
    expect(menu.getState().open).toBe('');
  });

  it('can be cancelled and reads markup', async () => {
    const menu = document.createElement('war-mega-menu');
    const link = document.createElement('a');
    link.href = '/x';
    link.textContent = 'Plain';
    menu.append(link);
    document.body.append(menu);
    await menu.updateComplete;
    expect(menu.model.map((i) => i.label)).toEqual(['Plain']);
    menu.items = items;
    menu.addEventListener('war-before-open', (e) => e.preventDefault());
    expect(menu.open('products')).toBe(false);
  });
});

describe('mega menu extras', () => {
  const mk = async (attrs: Record<string, string> = {}) => {
    const menu = document.createElement('war-mega-menu');
    for (const [k, v] of Object.entries(attrs)) menu.setAttribute(k, v);
    menu.items = [
      { id: 'a', label: 'A', href: '/a', badge: 3 },
      { id: 'b', label: 'B', href: '/b' },
      { id: 'c', label: 'C', href: '/c' },
      {
        id: 'd',
        label: 'D',
        sections: [{ links: [{ label: 'Deep', href: '/d', children: [{ label: 'Deeper', href: '/dd' }] }] }],
      },
    ];
    document.body.append(menu);
    await menu.updateComplete;
    return menu;
  };

  it('splits the bottom bar and computes safe insets', () => {
    expect(megaBottomBarSplit([1, 2, 3, 4, 5], 4)).toEqual({
      main: [1, 2, 3],
      more: [4, 5],
    });
    expect(megaBottomBarSplit([1, 2], 4).more).toEqual([]);
    expect(megaSafeInsets(8, { top: 40, left: Number.NaN })).toEqual({
      top: 40,
      right: 8,
      bottom: 8,
      left: 8,
    });
  });

  it('renders the bottom bar with a more panel', async () => {
    const menu = await mk({ 'mobile-mode': 'bottom', 'collapse-below': '99999', 'more-items': '3', 'current-href': '/a' });
    const bar = menu.shadowRoot!.querySelector('.drawer[data-mode="bottom"]')!;
    expect(bar.querySelectorAll('.tabbar > li')).toHaveLength(3);
    expect(bar.querySelector('[aria-current="page"]')).not.toBeNull();
    expect(bar.querySelector('.badge')!.textContent).toBe('3');
    bar.querySelector<HTMLElement>('.more-button')!.click();
    await menu.updateComplete;
    expect(menu.shadowRoot!.querySelectorAll('.more li')).toHaveLength(2);
  });

  it('renders a plain fallback list and a print list', async () => {
    const menu = await mk({ fallback: '' });
    expect(menu.shadowRoot!.querySelector('.bar')).toBeNull();
    expect(menu.shadowRoot!.querySelectorAll('.plain a')).toHaveLength(6);
    const printed = await mk({ 'print-layout': '' });
    expect(printed.shadowRoot!.querySelector('.print-only')).not.toBeNull();
    expect(printed.shadowRoot!.querySelector('.bar')).not.toBeNull();
  });

  it('renders server markup and checks hydration', () => {
    const list: WarMegaMenuItem[] = [
      { id: 'x', label: 'X & Y', href: '/x?a=1&b=2' },
    ];
    const html = megaPlainHtml(list);
    expect(html).toContain('X &amp; Y');
    expect(html).toContain('/x?a=1&amp;b=2');
    expect(megaHydrationMatches(html, list)).toBe(true);
    expect(megaHydrationMatches(html, [])).toBe(false);
    expect(megaHydrationKey(list)).toBe('x:/x?a=1&b=2:0');
  });

  it('describes framework bindings', () => {
    expect(megaBinding('react').changeEvent).toBe('onChange');
    expect(megaBinding('angular').valueProp).toBe('[value]');
    expect(megaBinding('vue').snippet).toContain('v-model');
    expect(megaBinding('blazor').valueProp).toBe('@bind-Value');
  });

  it('applies external values, test utils and adapters', async () => {
    const menu = await mk();
    expect(megaApplyExternal(menu, 'd')).toBe('opened');
    expect(megaApplyExternal(menu, 'd')).toBe('same');
    expect(megaApplyExternal(menu, 'a')).toBe('rejected');
    expect(megaApplyExternal(menu, '')).toBe('closed');
    expect(await megaTestUtils.interact(menu, 'toggle', 'd')).toBe('d');
    expect(megaTestUtils.state(menu).open).toBe('d');
    await megaTestUtils.setData(menu, [{ id: 'z', label: 'Z', href: '/z' }]);
    expect(menu.model.map((i) => i.id)).toEqual(['z']);
    const rows = [
      { id: 'p', label: 'P' },
      { id: 'c', parentId: 'p', label: 'C', href: '/c' },
      { id: 'g', parentId: 'c', label: 'G', href: '/g' },
    ];
    const built = megaFromRows(rows);
    expect(built[0]!.sections![0]!.links[0]!.children).toHaveLength(1);
    expect(megaToRows(built).map((r) => r.id)).toEqual(['p', 'c', 'g']);
  });

  it('registers under a prefix and loads lazily once', async () => {
    expect(megaRegisterAs('acme')).toBe('acme-mega-menu');
    expect(megaRegisterAs('acme')).toBe('acme-mega-menu');
    expect(customElements.get('acme-mega-menu')).toBeDefined();
    let calls = 0;
    const load = megaLazy(() => Promise.resolve(++calls));
    await load();
    await load();
    expect(calls).toBe(1);
  });
});
