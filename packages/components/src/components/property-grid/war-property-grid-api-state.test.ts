import { afterEach, describe, expect, it } from 'vitest';
import '../../index.js';
import { createPropertyGridApi } from './create-property-grid-api.js';
import type { WarStateStorageAdapter } from './api-types.js';
import { createGrid, getRow } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const value = { width: 7777, color: 'secretink', font: { size: 2 } };
const descriptors = {
  width: { category: 'Size' },
  font: { category: 'Look' },
  color: { category: 'Look' },
};

const draw = async (grid: WarPropertyGrid) => {
  await new Promise((done) => setTimeout(done, 30));
  await grid.updateComplete;
};

const createStore = (data = new Map<string, string>()) => {
  const adapter: WarStateStorageAdapter = {
    get: (key) => data.get(key),
    set: (key, text) => void data.set(key, text),
    remove: (key) => void data.delete(key),
  };
  return { data, adapter };
};

const open = async (options = {}) => {
  const grid = await createGrid({ value, descriptors });
  const api = createPropertyGridApi(grid, {
    stateKey: 'k',
    stateSaveDelay: 0,
    ...options,
  });
  await draw(grid);
  return { grid, api };
};

describe('saved state (PROP-A27-F02 to F11)', () => {
  it('restores headings, objects, width and search, and stores no value', async () => {
    const { data, adapter } = createStore();
    const options = {
      persistState: true,
      stateStorage: adapter,
      persistSearch: true,
    };
    const first = await open(options);
    await first.api.setState({
      version: 1,
      expandedCategories: ['Look'],
      expandedPaths: ['font'],
      splitterWidth: 55,
      searchText: 'si',
    });
    await draw(first.grid);
    expect(data.get('k')).not.toContain('secretink');
    expect(data.get('k')).not.toContain('7777');

    const next = await open(options);
    await draw(next.grid);
    expect(next.grid.nameWidth).toBe(55);
    expect(next.grid.search).toBe('si');
    expect(next.api.getState().expandedPaths).toEqual(['font']);
    expect(next.api.getState().expandedCategories).toEqual(['Look']);
  });

  it('leaves out excluded parts and the search unless asked', async () => {
    const { data, adapter } = createStore();
    const { grid, api } = await open({
      stateStorage: adapter,
      stateExclude: ['scroll'],
    });
    grid.search = 'secretink';
    await api.saveState();
    const saved = JSON.parse(data.get('k')!) as object;
    expect(saved).not.toHaveProperty('searchText');
    expect(saved).not.toHaveProperty('scroll');
    expect(api.getState({ include: [] })).toEqual({ version: 1 });
  });

  it('survives broken data and storage that throws', async () => {
    const errors: string[] = [];
    const broken = createStore(new Map([['k', '{oops']])).adapter;
    const full = {
      ...broken,
      set: () => {
        throw new Error('QuotaExceededError');
      },
    };
    const { api } = await open({ stateStorage: full });
    api.on('stateError', (event) => errors.push(event.operation));
    expect(await api.loadState()).toBe(false);
    expect(await api.saveState()).toBe(false);
    expect(errors).toEqual(['load', 'save']);
  });

  it('switches comparators and falls back for an unknown one', async () => {
    const { grid, api } = await open({
      sortComparators: { byName: () => 0 },
    });
    await api.setState({ version: 1, sortMode: 'byName' });
    expect(api.getState().sortMode).toBe('byName');
    await api.setState({ version: 1, sortMode: 'gone' });
    expect(api.getState().sortMode).toContain('categorized');
    expect(getRow(grid, 'width')).toBeTruthy();
  });

  it('tells what changed, resets and clears', async () => {
    const { data, adapter } = createStore();
    const { grid, api } = await open({ stateStorage: adapter });
    const seen: string[] = [];
    api.on('stateChange', (e) =>
      seen.push(`${e.source}:${e.changedParts.join()}`),
    );
    await api.setState({ version: 1, splitterWidth: 60 });
    await draw(grid);
    await api.setState({ version: 1, splitterWidth: 60 });
    await draw(grid);
    expect(seen).toEqual(['api:splitterWidth']);
    await api.resetState(['splitterWidth']);
    expect(grid.nameWidth).toBe(40);
    await api.saveState();
    await api.clearState();
    expect(data.size).toBe(0);
  });
});
