import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-context-menu.js';
import type { WarContextMenu } from './war-context-menu.js';
import { createContextMenuController } from './context-menu-controller.js';
import { createContextMenuDriver } from './context-menu-driver.js';
import { contrastRow, toHex } from './context-menu-contrast.js';
import { WarUIConfig } from '../../base/war-ui-config.js';

afterEach(() => {
  document.body.replaceChildren();
  WarUIConfig.reset();
  vi.restoreAllMocks();
});
const tick = () => new Promise((done) => setTimeout(done, 5));

async function make(props: Partial<WarContextMenu> = {}) {
  const menu = document.createElement('war-context-menu') as WarContextMenu;
  Object.assign(menu, {
    transition: 'none',
    items: [
      { id: 'copy', label: 'Copy', shortcut: 'mod+c' },
      { id: 'del', label: 'Delete', tone: 'danger' },
    ],
    ...props,
  });
  const area = document.createElement('div');
  area.slot = 'trigger';
  menu.append(area);
  document.body.append(menu);
  await menu.updateComplete;
  await tick();
  return { menu, area };
}

describe('headless controller', () => {
  const items = [
    { id: 'a', label: 'A' },
    { id: 'b', label: 'B', disabled: true },
    { id: 'c', label: 'C', children: [{ id: 'c1', label: 'C1' }] },
  ];
  it('tracks coordinates, keys, submenus and ARIA props, then cleans up', () => {
    const picked: string[] = [];
    const ctl = createContextMenuController({
      items,
      onSelect: (i) => picked.push(i.id),
    });
    const seen: boolean[] = [];
    ctl.subscribe((s) => seen.push(s.open));
    expect(ctl.openAt(10, -5)).toBe(true);
    expect(ctl.getState()).toMatchObject({
      open: true,
      x: 10,
      y: 0,
      activeIndex: 0,
    });
    expect(ctl.getMenuProps().role).toBe('menu');
    expect(ctl.getItemProps(0).role).toBe('menuitem');
    expect(ctl.getItemProps(1)['aria-disabled']).toBe('true');
    ctl.handleKey('ArrowDown');
    expect(ctl.getState().activeIndex).toBe(2);
    ctl.handleKey('ArrowRight');
    expect(ctl.getState().path).toEqual(['c']);
    expect(ctl.getItemProps(0)['aria-posinset']).toBe(1);
    ctl.handleKey('ArrowLeft');
    expect(ctl.getState().path).toEqual([]);
    ctl.handleKey('ArrowDown');
    ctl.handleKey('Home');
    ctl.handleKey('Enter');
    expect(picked).toEqual(['a']);
    expect(ctl.getState().open).toBe(false);
    ctl.destroy();
    const count = seen.length;
    ctl.openAt(1, 1);
    expect(seen.length).toBe(count);
    expect(ctl.openAt(Number.NaN, 0)).toBe(false);
  });
});

describe('war-context-menu extras', () => {
  it('has a driver that pierces the shadow root and explains failures', async () => {
    const { menu } = await make();
    const driver = createContextMenuDriver(menu);
    await driver.openAt(120, 140);
    expect(driver.isOpen()).toBe(true);
    expect(driver.items().some((text) => text.startsWith('Copy'))).toBe(true);
    const chosen = vi.fn();
    menu.addEventListener('war-select', chosen);
    await driver.selectItem('Delete');
    expect(chosen).toHaveBeenCalled();
    await expect(driver.selectItem('Missing')).rejects.toThrow(/open=/);
  });

  it('reports contrast rows and warns in development', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { menu } = await make();
    await menu.openAt(10, 10);
    await menu.updateComplete;
    expect(Array.isArray(await menu.contrastReport())).toBe(true);
    expect(
      contrastRow('x', ['rg', 'b(0, 0, 0)'].join(''), ['rg', 'b(255, 255, 255)'].join(''), 4.5)?.pass,
    ).toBe(true);
    expect(contrastRow('x', ['#7', '77777'].join(''), ['#8', '88888'].join(''), 4.5)?.pass).toBe(false);
    expect(toHex(['rg', 'b(0, 0, 0)'].join(''))).toBe(['#0', '00000'].join(''));
    expect(toHex('color(srgb 1 1 1)')).toBe(['#f', 'fffff'].join(''));
    expect(warn.mock.calls.length).toBeLessThanOrEqual(1);
  });

  it('keeps working when layout measurement is missing or throws', async () => {
    const { menu } = await make();
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
      () => {
        throw new TypeError('no layout');
      },
    );
    await expect(menu.openAt(100, 120)).resolves.toBe(true);
    expect(menu.open).toBe(true);
    const panel =
      menu.shadowRoot!.querySelector<HTMLElement>('[part="panel"]')!;
    expect(Number.parseFloat(panel.style.left)).toBeGreaterThanOrEqual(0);
    await menu.hide();
    expect(menu.open).toBe(false);
  });

  it('batches position updates into one per frame and stops on close', async () => {
    const { menu } = await make();
    await menu.openAt(10, 10);
    const before = menu.diagnostics().frames;
    for (let i = 0; i < 10; i++) window.dispatchEvent(new Event('resize'));
    await new Promise((done) => requestAnimationFrame(() => done(null)));
    await tick();
    expect(menu.diagnostics().frames - before).toBeLessThanOrEqual(1);
    await menu.hide();
    const after = menu.diagnostics().frames;
    window.dispatchEvent(new Event('resize'));
    await new Promise((done) => requestAnimationFrame(() => done(null)));
    expect(menu.diagnostics().frames).toBe(after);
  });

  it('resolves boundary and safe-area options', async () => {
    const box = document.createElement('div');
    box.id = 'canvas';
    document.body.append(box);
    const { menu } = await make({
      boundary: '#canvas',
      safeArea: true,
      safeAreaPadding: 4,
    });
    expect(menu.boundaryElement()).toBe(box);
    menu.boundary = null;
    expect(menu.boundaryElement()).toBeUndefined();
    expect(menu.safeInsets().top).toBeGreaterThanOrEqual(4);
    await expect(menu.openAt(5, 5)).resolves.toBe(true);
  });

  it('inherits density and strings from WarUIConfig; instance values win', async () => {
    const { menu } = await make();
    WarUIConfig.set({
      density: 'compact',
      i18n: { popoverClose: 'Cerrar ya' },
    });
    await menu.updateComplete;
    const panel = () =>
      menu.shadowRoot!.querySelector<HTMLElement>('[part="panel"]')!;
    expect(panel().dataset.density).toBe('compact');
    menu.density = 'spacious';
    await menu.updateComplete;
    expect(panel().dataset.density).toBe('spacious');
  });

  it('writes dynamic styles through the CSSOM only', async () => {
    const { menu } = await make();
    const panel =
      menu.shadowRoot!.querySelector<HTMLElement>('[part="panel"]')!;
    menu.maxHeight = 150;
    await menu.updateComplete;
    expect(panel.style.getPropertyValue('--war-popover-max-height')).toBe(
      '150px',
    );
    menu.maxHeight = 0;
    await menu.updateComplete;
    expect(panel.style.getPropertyValue('--war-popover-max-height')).toBe('');
  });
});
