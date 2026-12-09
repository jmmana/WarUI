import { afterEach, describe, expect, it } from 'vitest';
import './war-mega-menu.js';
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
