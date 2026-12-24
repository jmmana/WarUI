/** DATA-A05 F06 persisted expansion and F12 the group-by panel, from the component entry alone. Layout is checked in e2e. */
import { afterEach, describe, expect, it } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';
import { handleDelay, handleUntil, createList, getRoot, getAll, getOne, getRowKeys, getHeadingKeys, getEvents, handleKeyPress, people } from './groups-test-fixture.js';

afterEach(() => {
  document.body.replaceChildren();
});

function adapter(start?: string) {
  const store = new Map<string, string>(start ? [['k', start]] : []);
  const writes: string[] = [];
  return {
    store,
    writes,
    get: (key: string) => store.get(key) ?? null,
    set: (key: string, value: string) => void (writes.push(value), store.set(key, value)),
    remove: (key: string) => void store.delete(key),
  };
}
const persisted = (storage: unknown, version = 1) => ({ expansionPersistence: { storage, key: 'k', version } });

describe('F06 persisted expansion', () => {
  it('restores before the first paint and keeps aria-expanded right', async () => {
    const store = adapter(JSON.stringify({ v: 1, collapsed: ['a'], expanded: [] }));
    const view = document.createElement('war-data-view') as WarDataView;
    Object.assign(view, { keyField: 'id', data: people, groupBy: 'team', groupOptions: persisted(store) });
    const restored = getEvents(view, 'expansion-restore');
    let flashed = false;
    document.body.append(view);
    new MutationObserver(() => {
      if (getRowKeys(view).includes('1')) flashed = true;
    }).observe(getRoot(view), { childList: true, subtree: true });
    await handleUntil(() => getRowKeys(view).length === 2, 'two rows');
    expect(flashed).toBe(false);
    expect(getOne(view, '[data-key="a"] button').getAttribute('aria-expanded')).toBe('false');
    expect(restored[0]!['restored']).toBe(true);
  });

  it('writes late, prunes keys that are gone and clears', async () => {
    const store = adapter(JSON.stringify({ v: 1, collapsed: ['gone'], expanded: [] }));
    const view = createList({ data: people, groupBy: 'team', groupOptions: persisted(store) });
    await handleUntil(() => getHeadingKeys(view).length === 3, 'groups');
    getOne(view, '[data-key="b"] button').click();
    expect(store.writes).toHaveLength(0);
    await handleUntil(() => store.writes.length, 'write');
    expect(store.writes[0]).toContain('"collapsed":["b"]');
    view.clearPersistedExpansion();
    expect(store.store.size).toBe(0);
  });

  it('discards another version', async () => {
    const view = createList({ groupBy: 'team', groupOptions: persisted(adapter('{"v":1,"collapsed":["a"],"expanded":[]}'), 2) });
    const restored = getEvents(view, 'expansion-restore');
    view.data = people;
    await handleUntil(() => restored.length, 'event');
    expect(restored[0]!['reason']).toBe('version');
    await handleUntil(() => getRowKeys(view).length === 3, 'defaults');
  });

  it('survives a storage that throws', async () => {
    const original = Object.getOwnPropertyDescriptor(Storage.prototype, 'setItem')!;
    Object.defineProperty(Storage.prototype, 'setItem', {
      ...original,
      value: () => {
        throw new Error('quota');
      },
    });
    try {
      const view = createList({ data: people, groupBy: 'team', groupOptions: persisted('local') });
      await handleUntil(() => getHeadingKeys(view).length === 3, 'groups');
      getOne(view, '[data-key="b"] button').click();
      await handleDelay(350);
      expect(getRowKeys(view).includes('2')).toBe(false);
    } finally {
      Object.defineProperty(Storage.prototype, 'setItem', original);
    }
  });
});

describe('F12 group-by panel', () => {
  it('adds, reorders by keyboard and removes, reporting the source', async () => {
    const view = createList({
      data: people,
      groupOptions: { groupPanel: true, groupableFields: [{ field: 'team', label: 'Team' }, { field: 'city', label: 'City' }] },
    });
    const changes = getEvents(view, 'group-by-change');
    await handleUntil(() => getOne(view, '[part="group-add"]'), 'panel');
    const add = async (field: string) => {
      const select = getOne(view, '[part="group-add"]') as HTMLSelectElement;
      select.value = field;
      select.dispatchEvent(new Event('change'));
      await view.updateComplete;
    };
    await add('team');
    await handleUntil(() => getHeadingKeys(view).length === 3, 'grouped by team');
    expect((getOne(view, 'option[value="team"]') as HTMLOptionElement).disabled).toBe(true);
    await add('city');
    handleKeyPress(getAll(view, '[part="group-chip"]')[1]!, 'ArrowLeft', { altKey: true });
    await view.updateComplete;
    expect(changes[2]!['groupBy']).toEqual(['city', 'team']);
    expect(changes[2]!['source']).toBe('panel');
    getAll(view, 'button[aria-label^="Remove"]')[1]!.click();
    await view.updateComplete;
    getAll(view, 'button[aria-label^="Remove"]')[0]!.click();
    await handleUntil(() => getHeadingKeys(view).length === 0 && getRowKeys(view).length === 3, 'ungrouped');
    view.groupBy = 'city';
    await handleUntil(() => getAll(view, '[part="group-chip"]').length === 1, 'outside change shown');
  });

  it('offers only the panel fields', async () => {
    const view = createList({
      data: people,
      groupOptions: { groupPanel: { fields: ['city'] }, groupableFields: [{ field: 'team' }, { field: 'city' }] },
    });
    await handleUntil(() => getOne(view, '[part="group-add"]'), 'panel');
    expect(getAll(view, 'option')).toHaveLength(2);
  });
});
