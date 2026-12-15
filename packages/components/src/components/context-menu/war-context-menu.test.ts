import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-context-menu.js';
import type { WarContextMenu } from './war-context-menu.js';

afterEach(() => document.body.replaceChildren());

const tick = () => new Promise((done) => setTimeout(done, 5));

async function make(props: Partial<WarContextMenu> = {}) {
  const menu = document.createElement('war-context-menu') as WarContextMenu;
  Object.assign(menu, {
    transition: 'none',
    items: [
      { id: 'copy', label: 'Copy' },
      { id: 'del', label: 'Delete', tone: 'danger' },
    ],
    ...props,
  });
  const area = document.createElement('div');
  area.slot = 'trigger';
  area.dataset.context = '';
  area.dataset.row = '7';
  menu.append(area);
  document.body.append(menu);
  await menu.updateComplete;
  await tick();
  const item = (id: string) =>
    menu.shadowRoot!.querySelector<HTMLElement>(`[data-id="${id}"]`);
  return { menu, area, item };
}
const rightClick = (target: Element) =>
  target.dispatchEvent(
    new MouseEvent('contextmenu', {
      bubbles: true,
      composed: true,
      cancelable: true,
      clientX: 40,
      clientY: 50,
    }),
  );

describe('war-context-menu', () => {
  it('opens at the pointer with the data of the target', async () => {
    const action = vi.fn();
    const { menu, area, item } = await make({
      items: [{ id: 'a', label: 'A', action }],
    });
    rightClick(area);
    await tick();
    expect(menu.open).toBe(true);
    expect(menu.anchorPoint).toEqual({ x: 40, y: 50 });
    item('a')!.click();
    await tick();
    expect(action).toHaveBeenCalledWith(expect.objectContaining({ row: '7' }));
    expect(menu.open).toBe(false);
  });

  it('asks twice before destructive items and honours a veto', async () => {
    const { menu, item } = await make({ confirmDestructive: true });
    const spy = vi.fn();
    menu.addEventListener('war-select', spy);
    await menu.openAt(10, 10);
    item('del')!.click();
    await tick();
    expect(spy).not.toHaveBeenCalled();
    item('del')!.click();
    await tick();
    expect(spy).toHaveBeenCalledTimes(1);
    menu.addEventListener('war-before-select', (e) => e.preventDefault());
    await menu.openAt(10, 10);
    item('copy')!.click();
    await tick();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('isolates errors and offers undo', async () => {
    const undo = vi.fn();
    const { menu, item } = await make({
      items: [
        {
          id: 'bad',
          label: 'Bad',
          action: () => {
            throw new Error('x');
          },
        },
        { id: 'move', label: 'Move', action: () => {}, undo },
      ],
    });
    const errors = vi.fn();
    menu.addEventListener('war-action-error', errors);
    await menu.activateItem('bad');
    expect(errors).toHaveBeenCalled();
    await menu.activateItem('move');
    await menu.openAt(1, 1);
    item('__undo')!.click();
    await tick();
    expect(undo).toHaveBeenCalled();
  });

  it('loads submenus, hides items and reports bad input', async () => {
    const { menu, item } = await make({
      items: [
        {
          id: 'more',
          label: 'More',
          load: () => Promise.resolve([{ id: 'late', label: 'Late' }]),
        },
        { id: 'x', label: 'Hidden', hidden: true },
        { id: 'more', label: 'Duplicate' },
      ],
    });
    await menu.openAt(1, 1);
    await menu.activateItem('more');
    await tick();
    expect(item('late')).toBeTruthy();
    expect(item('x')).toBeNull();
    expect(await menu.validate()).toContain('duplicate id "more"');
    expect(await menu.openAt(NaN, 0)).toBe(false);
  });

  it('serves many targets through a selector', async () => {
    const row = document.body.appendChild(document.createElement('p'));
    row.className = 'row';
    const { menu } = await make({
      targets: '.row',
      contextItems: () => [{ id: 'r', label: 'Row action' }],
    });
    rightClick(row);
    await new Promise((done) => setTimeout(done, 20));
    expect(menu.open).toBe(true);
    expect(menu.items?.[0]?.id).toBe('r');
  });
});
