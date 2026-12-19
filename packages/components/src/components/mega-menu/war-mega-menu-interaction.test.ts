import { afterEach, describe, expect, it } from 'vitest';
import './war-mega-menu.js';
import {
  createSettleDelay,
  createMegaMenu,
  getRoot,
  getBar,
} from './__fixtures__/mega-menu-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('war-mega-menu rendering and clicking', () => {
  it('renders a bar item per top level entry', async () => {
    const menu = await createMegaMenu();
    expect(
      getBar(menu).map((b) => b.textContent.trim().replace('▾', '')),
    ).toEqual(['Home', 'Products', 'Company']);
  });

  it('opens a panel when its bar item is clicked and toggles it closed', async () => {
    const menu = await createMegaMenu();
    getBar(menu)[1]!.click();
    await menu.updateComplete;
    expect(menu.value).toBe('products');
    expect(getRoot(menu).querySelector('.panel')).not.toBeNull();
    expect(getBar(menu)[1]!.getAttribute('aria-expanded')).toBe('true');
    getBar(menu)[1]!.click();
    await menu.updateComplete;
    expect(menu.value).toBe('');
  });

  it('shows link descriptions and badges inside the panel', async () => {
    const menu = await createMegaMenu();
    menu.open('products');
    await menu.updateComplete;
    expect(getRoot(menu).querySelector('.panel')!.textContent).toContain('VMs');
    expect(getRoot(menu).querySelector('.badge')!.textContent).toBe('new');
  });

  it('fires navigate and link-click, tracks usage and closes after a link', async () => {
    const menu = await createMegaMenu({ trackUsage: true });
    const clicks: string[] = [];
    menu.addEventListener('war-link-click', (e) =>
      clicks.push((e as CustomEvent<{ href: string }>).detail.href),
    );
    menu.addEventListener('war-navigate', (e) => e.preventDefault());
    menu.open('products');
    await menu.updateComplete;
    getRoot(menu).querySelector<HTMLElement>('.panel .link')!.click();
    await menu.updateComplete;
    expect(clicks).toEqual(['/servers']);
    expect(menu.value).toBe('');
  });

  it('keeps a pinned panel open after a link click', async () => {
    const menu = await createMegaMenu();
    menu.open('products');
    menu.pin('products');
    await menu.updateComplete;
    getRoot(menu).querySelector<HTMLElement>('.panel .link')!.click();
    await menu.updateComplete;
    expect(menu.value).toBe('products');
  });

  it('shows the breadcrumb trail and recent links when asked', async () => {
    const menu = await createMegaMenu({
      showTrail: true,
      showRecent: true,
      trackUsage: true,
      currentHref: '/servers',
    });
    expect(getRoot(menu).querySelector('[part="trail"]')).not.toBeNull();
    menu.open('products');
    await menu.updateComplete;
    getRoot(menu).querySelector<HTMLElement>('.panel .link')!.click();
    await menu.updateComplete;
    expect(getRoot(menu).querySelector('[part="recent"]')).not.toBeNull();
  });

  it('renders a skip link', async () => {
    const menu = await createMegaMenu({ skipTarget: '#main' });
    expect(getRoot(menu).querySelector('a.skip')!.getAttribute('href')).toBe(
      '#main',
    );
  });

  it('marks the current page link', async () => {
    const menu = await createMegaMenu({ currentHref: '/' });
    expect(getRoot(menu).querySelector('[aria-current]')).not.toBeNull();
  });

  it('shows a search box and filters links', async () => {
    const menu = await createMegaMenu({ searchable: true });
    const input = getRoot(menu).querySelector<HTMLInputElement>('input')!;
    input.value = 'stor';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await menu.updateComplete;
    expect(getRoot(menu).textContent).toContain('Storage');
  });
});

describe('war-mega-menu pointer and document events', () => {
  it('closes on an outside pointer press', async () => {
    const menu = await createMegaMenu();
    menu.open('products');
    await menu.updateComplete;
    document.body.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true }),
    );
    await menu.updateComplete;
    expect(menu.value).toBe('');
  });

  it('keeps the panel open for presses inside the menu', async () => {
    const menu = await createMegaMenu();
    menu.open('products');
    await menu.updateComplete;
    menu.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, composed: true }),
    );
    expect(menu.value).toBe('products');
  });

  it('opens on hover after the open delay and closes after leaving', async () => {
    const menu = await createMegaMenu({
      trigger: 'hover',
      openDelay: 0,
      closeDelay: 0,
    } as never);
    const item = getBar(menu)[1]!;
    item.dispatchEvent(
      new PointerEvent('pointerenter', { pointerType: 'mouse' }),
    );
    await new Promise((done) => setTimeout(done, 30));
    expect(menu.value).toBe('products');
    item.dispatchEvent(
      new PointerEvent('pointerleave', { pointerType: 'mouse' }),
    );
    await new Promise((done) => setTimeout(done, 60));
    expect(menu.value).toBe('');
  });

  it('ignores hover from touch pointers', async () => {
    const menu = await createMegaMenu({
      trigger: 'hover',
      openDelay: 0,
    } as never);
    getBar(menu)[1]!.dispatchEvent(
      new PointerEvent('pointerenter', { pointerType: 'touch' }),
    );
    await new Promise((done) => setTimeout(done, 30));
    expect(menu.value).toBe('');
  });

  it('closes when the route changes', async () => {
    const menu = await createMegaMenu();
    menu.open('products');
    await menu.updateComplete;
    globalThis.dispatchEvent(new PopStateEvent('popstate'));
    await createSettleDelay();
    expect(menu.value).toBe('');
  });

  it('hides on scroll down and shows again on scroll up when sticky hide-on-scroll', async () => {
    const menu = await createMegaMenu({ sticky: 'hide-on-scroll' });
    Object.defineProperty(globalThis, 'scrollY', {
      value: 200,
      configurable: true,
    });
    globalThis.dispatchEvent(new Event('scroll'));
    expect(menu.hasAttribute('data-hidden')).toBe(true);
    Object.defineProperty(globalThis, 'scrollY', {
      value: 0,
      configurable: true,
    });
    globalThis.dispatchEvent(new Event('scroll'));
    expect(menu.hasAttribute('data-hidden')).toBe(false);
  });
});
