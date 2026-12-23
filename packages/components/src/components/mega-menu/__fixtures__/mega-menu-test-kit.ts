import type { WarMegaMenu } from '../war-mega-menu.js';
import type { WarMegaMenuItem } from '../mega-menu-model.js';

/** Helper for tests: sample menu items. */
export const MENU_ITEMS: WarMegaMenuItem[] = [
  { id: 'home', label: 'Home', href: '/' },
  {
    id: 'products',
    label: 'Products',
    sections: [
      {
        heading: 'Cloud',
        links: [
          { label: 'Servers', href: '/servers', description: 'VMs' },
          { label: 'Storage', href: '/storage', badge: 'new' },
          { label: 'Docs', href: 'https://example.com/docs' },
        ],
      },
    ],
  },
  {
    id: 'company',
    label: 'Company',
    sections: [{ links: [{ label: 'About', href: '/about' }] }],
  },
];

/** Helper for tests: create settle delay. */
export const createSettleDelay = () =>
  new Promise((done) => setTimeout(done, 10));

/** Helper for tests: create mega menu. */
export async function createMegaMenu(
  props: Partial<WarMegaMenu> = {},
): Promise<WarMegaMenu> {
  const menu = document.createElement('war-mega-menu');
  menu.items = MENU_ITEMS;
  Object.assign(menu, props);
  document.body.append(menu);
  await menu.updateComplete;
  return menu;
}

/** Helper for tests: get root. */
export const getRoot = (menu: WarMegaMenu) => menu.shadowRoot!;
/** Helper for tests: get bar. */
export const getBar = (menu: WarMegaMenu) =>
  Array.from(
    getRoot(menu).querySelectorAll<HTMLElement>('.items > li > .item'),
  );
/** Helper for tests: emit keydown. */
export const emitKeydown = (
  target: HTMLElement,
  k: string,
  init: KeyboardEventInit = {},
) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );
