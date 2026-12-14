/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/require-await */
import { themes } from '@warlockcode/warui-themes';
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-list.js';
import type { WarDataList } from './war-data-list.js';

const rows = Array.from({ length: 6 }, (_, i) => ({
  id: i + 1,
  name: `Item ${i + 1}`,
  qty: i,
}));
const create = (props: Record<string, unknown> = {}) => {
  const list = document.createElement(
    'war-data-list',
  ) as unknown as WarDataList;
  list.itemKey = 'id';
  list.textField = 'name';
  list.items = rows;
  Object.assign(list, props);
  document.body.append(list);
  return list;
};
const settle = async (list: WarDataList) => {
  for (let i = 0; i < 5; i++) {
    await Promise.resolve();
    await list.updateComplete;
  }
};
afterEach(() => document.body.replaceChildren());

describe('war-data-list theming', () => {
  it('applies themes, tokens, part classes and fires themeChange', async () => {
    const list = create({
      theme: 'dark',
      tokens: { '--war-datalist-gap': '2rem', display: 'block' },
      partClasses: { item: 'my-item' },
    });
    await settle(list);
    expect(list.getAttribute('data-scheme')).toBe('dark');
    expect(list.style.getPropertyValue('--war-datalist-gap')).toBe('2rem');
    expect(list.style.getPropertyValue('display')).toBe('');
    expect(
      list
        .shadowRoot!.querySelector('[part~="item"]')!
        .classList.contains('my-item'),
    ).toBe(true);
    const seen: unknown[] = [];
    list.addEventListener('themeChange', (e) =>
      seen.push((e as CustomEvent).detail.theme),
    );
    list.setTheme('high-contrast');
    await settle(list);
    expect(seen).toEqual(['high-contrast']);
    expect(list.getAttribute('data-scheme')).toBe('high-contrast');
    list.tokens = {};
    await settle(list);
    expect(list.style.getPropertyValue('--war-datalist-gap')).toBe('');
    expect(
      JSON.parse(list.exportTokens())['--war-datalist-focus-ring-width'],
    ).toBe('2px');
    expect(list.getPartNames()).toContain('title');
  });
});

describe('war-data-list state and export', () => {
  it('round-trips state and migrates old versions', async () => {
    const list = create({
      searchable: true,
      selectionMode: 'multiple',
      stateVersion: 2,
      stateMigrations: {
        1: (s: Record<string, unknown>) => ({ ...s, search: s['query'] }),
      },
    });
    await settle(list);
    list.selectKeys([2, 3]);
    const state = list.getState();
    expect(state.selection).toEqual([2, 3]);
    list.clearSelection();
    expect(list.setState(state)).toBe(true);
    expect(list.getSelectedKeys()).toEqual([2, 3]);
    expect(list.setState({ version: 1, query: 'item 4' })).toBe(true);
    expect(list.searchTerm).toBe('item 4');
    expect(list.setState({ version: 9 })).toBe(false);
    list.stateSlices = ['search'];
    expect(Object.keys(list.getState()).sort()).toEqual(['search', 'version']);
  });
  it('persists through an adapter with debounce and restores on key', async () => {
    vi.useFakeTimers();
    const store = new Map<string, string>();
    const adapter = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    };
    const list = create({
      stateAdapter: adapter,
      stateKey: 'k',
      stateDebounceMs: 50,
      selectionMode: 'multiple',
    });
    await settle(list);
    const events: number[] = [];
    list.addEventListener('stateChange', () => events.push(1));
    list.selectKeys([1]);
    await settle(list);
    vi.advanceTimersByTime(60);
    expect(store.get('k')).toContain('"selection":[1]');
    expect(events.length).toBe(1);
    vi.useRealTimers();
    const again = create({
      stateAdapter: adapter,
      stateKey: 'k',
      selectionMode: 'multiple',
    });
    await settle(again);
    expect(again.getSelectedKeys()).toEqual([1]);
    again.clearPersistedState();
    expect(store.get('k')).toBe('');
  });
  it('supports saved views, state undo and reset', async () => {
    vi.useFakeTimers();
    const list = create({
      searchable: true,
      stateHistory: true,
      stateDebounceMs: 10,
    });
    await settle(list);
    list.setSearchTerm('item 2');
    list.flushSearch();
    await settle(list);
    const view = list.saveView('Two');
    list.resetState();
    await settle(list);
    expect(list.searchTerm).toBe('');
    expect(list.applyView(view.id)).toBe(true);
    expect(list.searchTerm).toBe('item 2');
    expect(list.listViews()).toEqual([{ id: 'two', name: 'Two' }]);
    expect(list.removeView('two')).toBe(true);
    vi.useRealTimers();
  });
  it('exports csv, json and excel with scope and fields', async () => {
    const list = create({ selectionMode: 'multiple' });
    await settle(list);
    list.selectKeys([2]);
    expect(
      list.exportData({
        format: 'csv',
        scope: 'selected',
        fields: ['name', 'qty'],
      }),
    ).toBe('name,qty\r\nItem 2,1');
    expect(
      JSON.parse(
        list.exportData({ format: 'json', scope: 'all', fields: ['id'] }),
      ),
    ).toHaveLength(6);
    expect(list.exportData({ format: 'excel', scope: 'selected' })).toContain(
      '<table>',
    );
    const done = await list.exportAll({
      total: 7,
      chunkSize: 3,
      load: async (offset, limit) =>
        Array.from({ length: limit }, (_, i) => ({ n: offset + i })),
    });
    expect(done.cancelled).toBe(false);
    expect(done.text.split('\r\n').length).toBe(8);
    expect(await list.copySelected()).toBe('2\tItem 2\t1');
  });
  it('flags print mode on the host', async () => {
    const list = create({ printMode: true });
    await settle(list);
    expect(list.hasAttribute('print-mode')).toBe(true);
  });
});
