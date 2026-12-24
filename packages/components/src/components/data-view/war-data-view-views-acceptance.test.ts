import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

async function mount(savedViews: Record<string, unknown>, more: Record<string, unknown> = {}, props: Record<string, unknown> = {}): Promise<WarDataView> {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    stateOptions: { savedViews, ...more },
    rowColumns: [{ field: 'id' }, { field: 'name' }],
    data: [{ id: 1, name: 'b' }, { id: 2, name: 'a' }],
    ...props,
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
  history.replaceState(null, '', location.pathname);
});

type Saved = { id: string; name: string; createdAt: number; isDefault?: boolean; state: unknown };
const byName = [{ field: 'name', direction: 'asc' }];
const byId = [{ field: 'id', direction: 'desc' }];
const old = (isDefault = false): Saved => ({ id: 'old', name: 'Old', createdAt: 1, isDefault, state: { v: 1, sort: byName } });

/** A store whose `load` answers when the test says. */
function createStore() {
  const waiting: { answer(views: Saved[]): void; fail(): void }[] = [];
  const store = {
    load: vi.fn(() => new Promise<Saved[]>((answer, reject) => waiting.push({ answer, fail: () => reject(new Error('offline')) }))),
    save: vi.fn<(views: Saved[]) => Promise<void>>(() => Promise.resolve()),
  };
  return { store, waiting, getNames: () => store.save.mock.calls.at(-1)?.[0].map((view) => view.name) };
}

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

  it('keeps what the store held when a view is saved before it answers', async () => {
    const { store, waiting, getNames } = createStore();
    const element = await mount({ store });
    expect(element.saveView('New')).toBeDefined();
    expect(store.save).not.toHaveBeenCalled();
    expect(element.listViews().map((view) => view.name)).toEqual(['New']);
    waiting[0]!.answer([old()]);
    await settle(element);
    expect(getNames()).toEqual(['Old', 'New']);
    expect(store.save).toHaveBeenCalledTimes(1);
    expect(element.listViews().map((view) => view.name)).toEqual(['Old', 'New']);
  });

  it('stores nothing after a failed load, and writes what waited once a later load works', async () => {
    const { store, waiting, getNames } = createStore();
    const errors: string[] = [];
    const element = await mount({ store });
    element.addEventListener('war-persist-error', (event) => errors.push((event as CustomEvent<{ phase: string }>).detail.phase));
    waiting[0]!.fail();
    await settle(element);
    element.saveView('First');
    expect(store.load).toHaveBeenCalledTimes(2);
    waiting[1]!.fail();
    await settle(element);
    expect(errors).toEqual(['load', 'load']);
    expect(store.save).not.toHaveBeenCalled();
    element.saveView('Second');
    waiting[2]!.answer([old()]);
    await settle(element);
    expect(getNames()).toEqual(['Old', 'First', 'Second']);
  });

  it('puts the persisted state before the default view, from web storage or a slow store', async () => {
    localStorage.setItem('war-data-view-views:order', JSON.stringify([old(true)]));
    const envelope = { version: 1, key: 'war-data-view-state:order', state: { v: 1, sort: byId } };
    localStorage.setItem('war-data-view-state:order', JSON.stringify(envelope));
    const element = await mount({ key: 'order' }, { persistence: { key: 'order' } });
    await settle(element);
    expect(element.getSort()).toEqual(byId);
    element.remove();
    const storage = { load: () => new Promise((resolve) => setTimeout(() => resolve(envelope), 5)), save: () => {}, remove: () => {} };
    const slow = await mount({ key: 'order' }, { persistence: { key: 'order', storage } });
    await settle(slow);
    expect(slow.getSort()).toEqual(byId);
    slow.remove();
    const empty = await mount({ key: 'order' }, { persistence: { key: 'order', storage: { ...storage, load: () => Promise.resolve(null) } } });
    await settle(empty);
    expect(empty.getSort()).toEqual(byName);
  });

  it('puts a shared link and the URL state before the default view', async () => {
    localStorage.setItem('war-data-view-views:link', JSON.stringify([old(true)]));
    history.replaceState(null, '', `?view=j.${btoa(JSON.stringify({ v: 1, sort: byId }))}`);
    const shared = await mount({ key: 'link' }, { shareLink: {} });
    await settle(shared);
    expect(shared.getSort()).toEqual(byId);
    shared.remove();
    history.replaceState(null, '', '?dv.sort=id.desc');
    const linked = await mount({ key: 'link' }, { persistence: { storage: 'url' }, urlSync: { format: 'params' } });
    await settle(linked);
    expect(linked.getSort()).toEqual(byId);
  });

  it('leaves what the user changed when the default view arrives late', async () => {
    const { store, waiting } = createStore();
    const element = await mount({ store });
    element.setSort(byId as never, 'user');
    await settle(element);
    waiting[0]!.answer([old(true)]);
    await settle(element);
    expect(element.getSort()).toEqual(byId);
  });

  it('takes its words from the texts of the view and keeps the focus across a redraw', async () => {
    const menu = createMenu();
    localStorage.setItem('war-data-view-views:words', JSON.stringify([old()]));
    const element = await mount({ key: 'words', menu }, {}, { messages: { 'views.title': 'Vistas', 'views.saveAs': 'Guardar como', 'views.nameTaken': 'Ese nombre ya existe' } });
    await settle(element);
    const opener = menu.querySelector('button')!;
    await vi.waitFor(() => expect(opener.textContent).toBe('Vistas'));
    expect([...menu.querySelectorAll('button')].map((button) => button.textContent)).toContain('Guardar como');
    element.saveView('Mine');
    await settle(element);
    opener.click();
    getItem(menu, 'Old').focus();
    element.saveView('Third');
    await settle(element);
    expect(document.activeElement!.textContent).toBe('Old');
    element.deleteView('old');
    await settle(element);
    expect(document.activeElement).toBe(opener);
    const field = menu.querySelector('input')!;
    opener.click();
    getItem(menu, 'Rename to the typed name').click();
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(menu.textContent).toContain('Type a name first');
    field.value = 'mine';
    field.dispatchEvent(new Event('input'));
    expect(field.hasAttribute('aria-invalid')).toBe(false);
    opener.click();
    getItem(menu, 'Rename to the typed name').click();
    expect(menu.textContent).toContain('Ese nombre ya existe');
  });
});
