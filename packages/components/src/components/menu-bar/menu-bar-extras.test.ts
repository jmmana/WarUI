import { afterEach, describe, expect, it } from 'vitest';
import './war-menu-bar.js';
import type { WarMenuBar, WarMenuBarItem } from './war-menu-bar.js';
import { menuBarTestUtils } from './menu-bar-testing.js';

afterEach(() => document.body.replaceChildren());
const tick = () => new Promise((done) => setTimeout(done, 10));
const items = (): WarMenuBarItem[] => [
  {
    id: 'file',
    label: 'File',
    children: [
      { id: 'dark', label: 'Dark mode', type: 'switch' },
      {
        id: 'doc',
        label: 'Doc',
        actions: [{ id: 'del', label: 'Delete', confirmMessage: 'Sure?' }],
      },
    ],
  },
  { id: 'edit', label: 'Edit', children: [{ id: 'undo', label: 'Undo' }] },
];
async function make(props: Partial<WarMenuBar> = {}) {
  const bar = document.createElement('war-menu-bar') as WarMenuBar;
  Object.assign(bar, { items: items(), ...props });
  document.body.append(bar);
  await bar.updateComplete;
  await tick();
  return bar;
}
const ptr = (type: string, x: number, pointerType = 'touch') => {
  const e = new Event(type, { bubbles: true }) as Event &
    Record<string, unknown>;
  Object.assign(e, { pointerType, clientX: x, clientY: 0, pointerId: 1 });
  return e;
};

describe('war-menu-bar extras', () => {
  it('creates menus lazily and exposes lazy placeholders as menuitems', async () => {
    const bar = await make();
    expect(bar.shadowRoot!.querySelectorAll('war-context-menu').length).toBe(0);
    const trigger =
      bar.shadowRoot!.querySelector<HTMLElement>('[data-top="file"]')!;
    expect(trigger.getAttribute('role')).toBe('menuitem');
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    await bar.openMenu('file');
    await tick();
    expect(bar.shadowRoot!.querySelectorAll('war-context-menu').length).toBe(1);
    expect(menuBarTestUtils.topLevel(bar)).toContain('Edit');
  });

  it('renders everything at once when lazy-menus is off', async () => {
    const bar = await make({ lazyMenus: false });
    expect(bar.shadowRoot!.querySelectorAll('war-context-menu').length).toBe(2);
  });

  it('applies brand and palette tokens and reports contrast', async () => {
    const bar = await make({ brand: ['#1', 'b5e20'].join('') });
    expect(bar.style.getPropertyValue('--war-menu-bar-accent')).not.toBe('');
    expect((await bar.getBrandReport())?.contrast.length).toBeGreaterThan(0);
    expect(await bar.getBrandTokensCss()).toContain('--war-menu-bar-accent');
    bar.brand = 'not a colour {';
    await bar.updateComplete;
    expect((await bar.getBrandReport())?.ok).toBe(false);
    bar.brand = '';
    await bar.updateComplete;
    expect(bar.style.getPropertyValue('--war-menu-bar-accent')).toBe('');
  });

  it('follows the input type and honours the override', async () => {
    const bar = await make();
    expect(bar.getInputMode()).toBe('pointer');
    bar.dispatchEvent(ptr('pointerover', 0));
    expect(bar.getInputMode()).toBe('touch');
    bar.dispatchEvent(ptr('pointerover', 0, 'mouse'));
    expect(bar.getInputMode()).toBe('pointer');
    bar.inputMode = 'touch';
    expect(bar.getInputMode()).toBe('touch');
  });

  it('closes an open menu on a horizontal swipe when gestures are on', async () => {
    const bar = await make({ gestures: true });
    await bar.openMenu('file');
    await tick();
    bar.dispatchEvent(ptr('pointerdown', 200));
    bar.dispatchEvent(ptr('pointerup', 100));
    await tick();
    expect(bar.getState().open).not.toBe('file');
  });

  it('ignores swipes when gestures are off', async () => {
    const bar = await make();
    await bar.openMenu('file');
    await tick();
    let fired = 0;
    bar.addEventListener('gesture', () => fired++);
    bar.dispatchEvent(ptr('pointerdown', 200));
    bar.dispatchEvent(ptr('pointerup', 100));
    expect(fired).toBe(0);
  });

  it('builds an escaped static fallback list', async () => {
    const bar = await make({
      items: [
        {
          id: 'a',
          label: '<b>A</b>',
          children: [{ id: 'b', label: 'B', href: '/b' }],
        },
      ],
    });
    const html = bar.staticFallback();
    expect(html).toContain('<nav');
    expect(html).not.toContain('<b>A');
    expect(html).toContain('href="/b"');
  });

  it('test utils open and choose by visible name', async () => {
    const bar = await make({ lazyMenus: false });
    expect(await menuBarTestUtils.interact(bar, 'open', 'Edit')).toBe(true);
    expect(await menuBarTestUtils.interact(bar, 'choose', 'Nope')).toBe(false);
  });
});
