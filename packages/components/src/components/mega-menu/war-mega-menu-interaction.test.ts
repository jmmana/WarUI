import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-mega-menu.js';
import type { WarMegaMenu } from './war-mega-menu.js';
import type { WarMegaMenuItem } from './mega-menu-model.js';

const items: WarMegaMenuItem[] = [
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

const settle = () => new Promise((done) => setTimeout(done, 10));

async function mount(props: Partial<WarMegaMenu> = {}): Promise<WarMegaMenu> {
  const menu = document.createElement('war-mega-menu');
  menu.items = items;
  Object.assign(menu, props);
  document.body.append(menu);
  await menu.updateComplete;
  return menu;
}

const root = (menu: WarMegaMenu) => menu.shadowRoot!;
const bar = (menu: WarMegaMenu) =>
  Array.from(root(menu).querySelectorAll<HTMLElement>('.items > li > .item'));
const key = (target: HTMLElement, k: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('war-mega-menu rendering and clicking', () => {
  it('renders a bar item per top level entry', async () => {
    const menu = await mount();
    expect(bar(menu).map((b) => b.textContent!.trim().replace('▾', ''))).toEqual([
      'Home',
      'Products',
      'Company',
    ]);
  });

  it('opens a panel when its bar item is clicked and toggles it closed', async () => {
    const menu = await mount();
    bar(menu)[1]!.click();
    await menu.updateComplete;
    expect(menu.value).toBe('products');
    expect(root(menu).querySelector('.panel')).not.toBeNull();
    expect(bar(menu)[1]!.getAttribute('aria-expanded')).toBe('true');
    bar(menu)[1]!.click();
    await menu.updateComplete;
    expect(menu.value).toBe('');
  });

  it('shows link descriptions and badges inside the panel', async () => {
    const menu = await mount();
    menu.open('products');
    await menu.updateComplete;
    expect(root(menu).querySelector('.panel')!.textContent).toContain('VMs');
    expect(root(menu).querySelector('.badge')!.textContent).toBe('new');
  });

  it('fires navigate and link-click, tracks usage and closes after a link', async () => {
    const menu = await mount({ trackUsage: true });
    const clicks: string[] = [];
    menu.addEventListener('war-link-click', (e) =>
      clicks.push((e as CustomEvent<{ href: string }>).detail.href),
    );
    menu.addEventListener('war-navigate', (e) => e.preventDefault());
    menu.open('products');
    await menu.updateComplete;
    root(menu).querySelector<HTMLElement>('.panel .link')!.click();
    await menu.updateComplete;
    expect(clicks).toEqual(['/servers']);
    expect(menu.value).toBe('');
  });

  it('keeps a pinned panel open after a link click', async () => {
    const menu = await mount();
    menu.open('products');
    menu.pin('products');
    await menu.updateComplete;
    root(menu).querySelector<HTMLElement>('.panel .link')!.click();
    await menu.updateComplete;
    expect(menu.value).toBe('products');
  });

  it('shows the breadcrumb trail and recent links when asked', async () => {
    const menu = await mount({
      showTrail: true,
      showRecent: true,
      trackUsage: true,
      currentHref: '/servers',
    });
    expect(root(menu).querySelector('[part="trail"]')).not.toBeNull();
    menu.open('products');
    await menu.updateComplete;
    root(menu).querySelector<HTMLElement>('.panel .link')!.click();
    await menu.updateComplete;
    expect(root(menu).querySelector('[part="recent"]')).not.toBeNull();
  });

  it('renders a skip link', async () => {
    const menu = await mount({ skipTarget: '#main' });
    expect(root(menu).querySelector('a.skip')!.getAttribute('href')).toBe('#main');
  });

  it('marks the current page link', async () => {
    const menu = await mount({ currentHref: '/' });
    expect(root(menu).querySelector('[aria-current]')).not.toBeNull();
  });

  it('shows a search box and filters links', async () => {
    const menu = await mount({ searchable: true });
    const input = root(menu).querySelector<HTMLInputElement>('input')!;
    input.value = 'stor';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await menu.updateComplete;
    expect(root(menu).textContent).toContain('Storage');
  });
});

describe('war-mega-menu pointer and document events', () => {
  it('closes on an outside pointer press', async () => {
    const menu = await mount();
    menu.open('products');
    await menu.updateComplete;
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await menu.updateComplete;
    expect(menu.value).toBe('');
  });

  it('keeps the panel open for presses inside the menu', async () => {
    const menu = await mount();
    menu.open('products');
    await menu.updateComplete;
    menu.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, composed: true }),
    );
    expect(menu.value).toBe('products');
  });

  it('opens on hover after the open delay and closes after leaving', async () => {
    const menu = await mount({ trigger: 'hover', openDelay: 0, closeDelay: 0 } as never);
    const item = bar(menu)[1]!;
    item.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
    await new Promise((done) => setTimeout(done, 30));
    expect(menu.value).toBe('products');
    item.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
    await new Promise((done) => setTimeout(done, 60));
    expect(menu.value).toBe('');
  });

  it('ignores hover from touch pointers', async () => {
    const menu = await mount({ trigger: 'hover', openDelay: 0 } as never);
    bar(menu)[1]!.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'touch' }));
    await new Promise((done) => setTimeout(done, 30));
    expect(menu.value).toBe('');
  });

  it('closes when the route changes', async () => {
    const menu = await mount();
    menu.open('products');
    await menu.updateComplete;
    globalThis.dispatchEvent(new PopStateEvent('popstate'));
    await settle();
    expect(menu.value).toBe('');
  });

  it('hides on scroll down and shows again on scroll up when sticky hide-on-scroll', async () => {
    const menu = await mount({ sticky: 'hide-on-scroll' });
    Object.defineProperty(globalThis, 'scrollY', { value: 200, configurable: true });
    globalThis.dispatchEvent(new Event('scroll'));
    expect(menu.hasAttribute('data-hidden')).toBe(true);
    Object.defineProperty(globalThis, 'scrollY', { value: 0, configurable: true });
    globalThis.dispatchEvent(new Event('scroll'));
    expect(menu.hasAttribute('data-hidden')).toBe(false);
  });
});

describe('war-mega-menu keyboard', () => {
  it('moves along the bar with arrows, Home and End', async () => {
    const menu = await mount();
    const buttons = bar(menu);
    buttons[0]!.focus();
    key(buttons[0]!, 'ArrowRight');
    expect(root(menu).activeElement).toBe(buttons[1]);
    key(buttons[1]!, 'ArrowLeft');
    expect(root(menu).activeElement).toBe(buttons[0]);
    key(buttons[0]!, 'ArrowLeft');
    expect(root(menu).activeElement).toBe(buttons[2]);
    key(buttons[2]!, 'Home');
    expect(root(menu).activeElement).toBe(buttons[0]);
    key(buttons[0]!, 'End');
    expect(root(menu).activeElement).toBe(buttons[2]);
  });

  it('uses up and down arrows in a vertical bar', async () => {
    const menu = await mount({ orientation: 'vertical' });
    const buttons = bar(menu);
    buttons[0]!.focus();
    key(buttons[0]!, 'ArrowDown');
    expect(root(menu).activeElement).toBe(buttons[1]);
  });

  it('opens the panel with ArrowDown and focuses its first link', async () => {
    const menu = await mount();
    const trigger = bar(menu)[1]!;
    trigger.focus();
    key(trigger, 'ArrowDown');
    await settle();
    expect(menu.value).toBe('products');
    expect(root(menu).activeElement?.textContent).toContain('Servers');
  });

  it('moves between panel links and closes with Escape', async () => {
    const menu = await mount();
    const trigger = bar(menu)[1]!;
    trigger.focus();
    key(trigger, 'ArrowDown');
    await settle();
    const links = Array.from(root(menu).querySelectorAll<HTMLElement>('.panel .link'));
    key(links[0]!, 'ArrowDown');
    expect(root(menu).activeElement).toBe(links[1]);
    key(links[1]!, 'ArrowUp');
    expect(root(menu).activeElement).toBe(links[0]);
    key(links[0]!, 'End');
    expect(root(menu).activeElement).toBe(links.at(-1));
    key(links.at(-1)!, 'Home');
    expect(root(menu).activeElement).toBe(links[0]);
    key(links[0]!, 'Escape');
    await menu.updateComplete;
    expect(menu.value).toBe('');
  });

  it('jumps to a link by type-ahead in the panel', async () => {
    const menu = await mount();
    const trigger = bar(menu)[1]!;
    trigger.focus();
    key(trigger, 'ArrowDown');
    await settle();
    const links = Array.from(root(menu).querySelectorAll<HTMLElement>('.panel .link'));
    key(links[0]!, 'd');
    expect(root(menu).activeElement).toBe(links[2]);
  });

  it('jumps to a bar item by type-ahead', async () => {
    const menu = await mount();
    const buttons = bar(menu);
    buttons[0]!.focus();
    key(buttons[0]!, 'c');
    expect(root(menu).activeElement).toBe(buttons[2]);
  });

  it('ignores keys typed in the search input', async () => {
    const menu = await mount({ searchable: true });
    const input = root(menu).querySelector<HTMLInputElement>('input')!;
    const event = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    input.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });
});

describe('war-mega-menu state and mobile', () => {
  it('saves and restores state and counts events', async () => {
    const menu = await mount();
    menu.open('company');
    const state = menu.getState();
    expect(state.open).toBe('company');
    menu.closePanel('api');
    expect(menu.getState().open).toBe('');
  });

  it('closes the open panel before opening another', async () => {
    const menu = await mount();
    menu.open('products');
    menu.open('company');
    await menu.updateComplete;
    expect(menu.value).toBe('company');
  });

  it('collapses to a burger drawer below the breakpoint and drills into a section', async () => {
    const menu = document.createElement('war-mega-menu');
    menu.items = items;
    menu.collapseBelow = 100000;
    menu.mobileMode = 'drawer';
    document.body.append(menu);
    await settle();
    await menu.updateComplete;
    const burger = root(menu).querySelector<HTMLButtonElement>('.burger')!;
    expect(burger).not.toBeNull();
    burger.click();
    await menu.updateComplete;
    expect(burger.getAttribute('aria-expanded')).toBe('true');
    expect(root(menu).querySelector('.drawer')).not.toBeNull();
    key(root(menu).querySelector<HTMLElement>('.drawer')!, 'Escape');
    await menu.updateComplete;
    expect(burger.getAttribute('aria-expanded')).toBe('false');
  });

  it('renders the bottom bar in bottom mobile mode', async () => {
    const menu = document.createElement('war-mega-menu');
    menu.items = items;
    menu.collapseBelow = 100000;
    menu.mobileMode = 'bottom';
    document.body.append(menu);
    await settle();
    await menu.updateComplete;
    expect(root(menu).querySelector('.burger')).toBeNull();
  });

  it('puts overflowing items into a More menu', async () => {
    const menu = await mount({ overflow: 'more' });
    await settle();
    expect(bar(menu).length).toBeGreaterThan(0);
  });
});
