import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

async function mount(savedViews: Record<string, unknown>): Promise<WarDataView> {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    stateOptions: { savedViews },
    rowColumns: [{ field: 'id' }, { field: 'name' }],
    data: [{ id: 1, name: 'b' }, { id: 2, name: 'a' }],
  });
  document.body.append(element);
  await vi.waitFor(() => expect(element.getExportRowCount()).toBe(2), { timeout: 5000 });
  await element.updateComplete;
  return element;
}

const settle = async (element: WarDataView) => {
  await new Promise((resolve) => setTimeout(resolve, 20));
  await element.updateComplete;
};

const createMenu = () => document.body.appendChild(document.createElement('div'));
const getItem = (menu: HTMLElement, text: string) =>
  [...menu.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]')].find((item) => item.textContent === text)!;

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('DATA-A12-F16 saved views', () => {
  it('keeps names apart from case and asks before replacing', async () => {
    const confirmOverwrite = vi.fn(() => false);
    const element = await mount({ confirmOverwrite });
    element.saveView('Mine');
    expect(element.saveView('MINE')).toBeUndefined();
    expect(confirmOverwrite).toHaveBeenCalledWith('Mine');
    expect(element.listViews().map((view) => view.name)).toEqual(['Mine']);
  });

  it('shows the change in words, reverts, and applies the default on mount', async () => {
    const menu = createMenu();
    const element = await mount({ key: 'f16', menu });
    element.setSort([{ field: 'name', direction: 'asc' }], 'user');
    await settle(element);
    menu.querySelector('input')!.value = 'By name';
    [...menu.querySelectorAll('button')].find((button) => button.textContent === 'Save current as')!.click();
    await settle(element);
    element.setSort([], 'user');
    await settle(element);
    expect(menu.querySelector('button')!.textContent).toBe('Views: By name (modified)');
    getItem(menu, 'Revert').click();
    await settle(element);
    expect(element.getSort()).toEqual([{ field: 'name', direction: 'asc' }]);
    expect(menu.querySelector('button')!.textContent).toBe('Views: By name');
    getItem(menu, 'Set or unset as default').click();
    element.remove();
    const again = await mount({ key: 'f16', menu: createMenu() });
    await settle(again);
    expect(again.getSort()).toEqual([{ field: 'name', direction: 'asc' }]);
  });

  it('is worked by keyboard, and takes a store that answers later', async () => {
    const menu = createMenu();
    const saved = [{ id: 'a', name: 'A', createdAt: 1, state: { v: 1 } }, { id: 'b', name: 'B', createdAt: 2, state: { v: 1 } }];
    const element = await mount({ menu, store: { load: () => Promise.resolve(saved), save: () => Promise.resolve() } });
    await settle(element);
    menu.querySelector('button')!.click();
    expect(document.activeElement!.textContent).toBe('A');
    const press = (key: string) => document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    press('ArrowDown');
    expect(document.activeElement!.textContent).toBe('B');
    press('Escape');
    expect(menu.querySelector('button')!.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(menu.querySelector('button'));
  });
});
