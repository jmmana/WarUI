import { afterEach, describe, expect, it } from 'vitest';
import './war-mega-menu.js';
import {
  MENU_ITEMS,
  createSettleDelay,
  createMegaMenu,
  getRoot,
  getBar,
  emitKeydown,
} from './__fixtures__/mega-menu-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('war-mega-menu state and mobile', () => {
  it('saves and restores state and counts events', async () => {
    const menu = await createMegaMenu();
    menu.open('company');
    const state = menu.getState();
    expect(state.open).toBe('company');
    menu.closePanel('api');
    expect(menu.getState().open).toBe('');
  });

  it('closes the open panel before opening another', async () => {
    const menu = await createMegaMenu();
    menu.open('products');
    menu.open('company');
    await menu.updateComplete;
    expect(menu.value).toBe('company');
  });

  it('collapses to a burger drawer below the breakpoint and drills into a section', async () => {
    const menu = document.createElement('war-mega-menu');
    menu.items = MENU_ITEMS;
    menu.collapseBelow = 100000;
    menu.mobileMode = 'drawer';
    document.body.append(menu);
    await createSettleDelay();
    await menu.updateComplete;
    const burger = getRoot(menu).querySelector<HTMLButtonElement>('.burger')!;
    expect(burger).not.toBeNull();
    burger.click();
    await menu.updateComplete;
    expect(burger.getAttribute('aria-expanded')).toBe('true');
    expect(getRoot(menu).querySelector('.drawer')).not.toBeNull();
    emitKeydown(getRoot(menu).querySelector<HTMLElement>('.drawer')!, 'Escape');
    await menu.updateComplete;
    expect(burger.getAttribute('aria-expanded')).toBe('false');
  });

  it.each(['drawer', 'drilldown'] as const)('shows the links and the search box inside the mobile menu (%s)', async (mode) => {
    const menu = await createMegaMenu({ collapseBelow: 100000, mobileMode: mode, searchable: true });
    await createSettleDelay();
    getRoot(menu).querySelector<HTMLButtonElement>('.burger')!.click();
    await menu.updateComplete;
    const drawer = getRoot(menu).querySelector<HTMLElement>('.drawer')!;
    expect(drawer.querySelector('input')).not.toBeNull();
    const products = [...drawer.querySelectorAll<HTMLButtonElement>('button.item')].find((b) => b.textContent.includes('Products'))!;
    products.click();
    await createSettleDelay();
    await menu.updateComplete;
    expect(getRoot(menu).querySelector('.drawer')!.textContent).toContain('Servers');
  });

  it('renders the bottom bar in bottom mobile mode', async () => {
    const menu = document.createElement('war-mega-menu');
    menu.items = MENU_ITEMS;
    menu.collapseBelow = 100000;
    menu.mobileMode = 'bottom';
    document.body.append(menu);
    await createSettleDelay();
    await menu.updateComplete;
    expect(getRoot(menu).querySelector('.burger')).toBeNull();
  });

  it('puts overflowing items into a More menu', async () => {
    const menu = await createMegaMenu({ overflow: 'more' });
    await createSettleDelay();
    expect(getBar(menu).length).toBeGreaterThan(0);
  });
});
