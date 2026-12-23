/**
 * DATA-A05 F06, F12, F13, F15, F16, F17, F18, F19 and F22 from the component
 * entry alone: everything they need must arrive by itself.
 */
import { html } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';

type Row = Record<string, unknown>;
type Root = ShadowRoot;

const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
async function until(check: () => unknown, what: string): Promise<void> {
  for (let i = 0; i < 300; i++) {
    if (check()) return;
    await wait(10);
  }
  throw new Error(`never: ${what}`);
}
function make(props: Record<string, unknown>, height = 0): WarDataView {
  const view = document.createElement('war-data-view') as WarDataView;
  Object.assign(view, props);
  if (height) view.style.cssText = `display:block;height:${height}px;overflow:auto`;
  document.body.append(view);
  return view;
}
const root = (view: WarDataView): Root => view.shadowRoot as Root;
const all = (view: WarDataView, selector: string): HTMLElement[] => [...root(view).querySelectorAll<HTMLElement>(selector)];
const one = (view: WarDataView, selector: string): HTMLElement => all(view, selector)[0]!;
const keys = (view: WarDataView): string[] => all(view, '[data-war-row]').map((row) => row.dataset['key']!);
const heads = (view: WarDataView): string[] => all(view, '[part="group-header"]').map((el) => el.dataset['key']!);
function record(view: WarDataView, name: string): Row[] {
  const seen: Row[] = [];
  view.addEventListener(`war-${name}`, (event) => seen.push((event as CustomEvent<Row>).detail));
  return seen;
}
const press = (target: HTMLElement, key: string, more: KeyboardEventInit = {}): void => {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...more }));
};
const people: Row[] = [
  { id: 1, name: 'Ana', team: 'a', city: 'x' },
  { id: 2, name: 'Bo', team: 'b', city: 'y' },
  { id: 3, name: 'Cy', team: 'c', city: 'x' },
];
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

afterEach(() => {
  document.body.replaceChildren();
});

describe('F06 persisted expansion', () => {
  it('restores before the first paint and keeps aria-expanded right', async () => {
    const store = adapter(JSON.stringify({ v: 1, collapsed: ['a'], expanded: [] }));
    const view = document.createElement('war-data-view') as WarDataView;
    Object.assign(view, { data: people, groupBy: 'team', groupOptions: persisted(store) });
    const restored = record(view, 'expansion-restore');
    let flashed = false;
    document.body.append(view);
    new MutationObserver(() => {
      if (keys(view).includes('1')) flashed = true;
    }).observe(root(view), { childList: true, subtree: true });
    await until(() => keys(view).length === 2, 'two rows');
    expect(flashed).toBe(false);
    expect(one(view, '[data-key="a"] button').getAttribute('aria-expanded')).toBe('false');
    expect(restored[0]!['restored']).toBe(true);
  });

  it('writes late, prunes keys that are gone and clears', async () => {
    const store = adapter(JSON.stringify({ v: 1, collapsed: ['gone'], expanded: [] }));
    const view = make({ data: people, groupBy: 'team', groupOptions: persisted(store) });
    await until(() => heads(view).length === 3, 'groups');
    one(view, '[data-key="b"] button').click();
    expect(store.writes).toHaveLength(0);
    await until(() => store.writes.length, 'write');
    expect(store.writes[0]).toContain('"collapsed":["b"]');
    view.clearPersistedExpansion();
    expect(store.store.size).toBe(0);
  });

  it('discards another version', async () => {
    const view = make({ groupBy: 'team', groupOptions: persisted(adapter('{"v":1,"collapsed":["a"],"expanded":[]}'), 2) });
    const restored = record(view, 'expansion-restore');
    view.data = people;
    await until(() => restored.length, 'event');
    expect(restored[0]!['reason']).toBe('version');
    await until(() => keys(view).length === 3, 'defaults');
  });

  it('survives a storage that throws', async () => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new Error('quota');
    };
    try {
      const view = make({ data: people, groupBy: 'team', groupOptions: persisted('local') });
      await until(() => heads(view).length === 3, 'groups');
      one(view, '[data-key="b"] button').click();
      await wait(350);
      expect(keys(view).includes('2')).toBe(false);
    } finally {
      Storage.prototype.setItem = set;
    }
  });
});

describe('F12 group-by panel', () => {
  it('adds, reorders by keyboard and removes, reporting the source', async () => {
    const view = make({
      data: people,
      groupOptions: { groupPanel: true, groupableFields: [{ field: 'team', label: 'Team' }, { field: 'city', label: 'City' }] },
    });
    const changes = record(view, 'group-by-change');
    await until(() => one(view, '[part="group-add"]'), 'panel');
    const add = async (field: string) => {
      const select = one(view, '[part="group-add"]') as HTMLSelectElement;
      select.value = field;
      select.dispatchEvent(new Event('change'));
      await view.updateComplete;
    };
    await add('team');
    await until(() => heads(view).length === 3, 'grouped by team');
    expect((one(view, 'option[value="team"]') as HTMLOptionElement).disabled).toBe(true);
    await add('city');
    press(all(view, '[part="group-chip"]')[1]!, 'ArrowLeft', { altKey: true });
    await view.updateComplete;
    expect(changes[2]!['groupBy']).toEqual(['city', 'team']);
    expect(changes[2]!['source']).toBe('panel');
    all(view, 'button[aria-label^="Remove"]')[1]!.click();
    await view.updateComplete;
    all(view, 'button[aria-label^="Remove"]')[0]!.click();
    await until(() => heads(view).length === 0 && keys(view).length === 3, 'ungrouped');
    view.groupBy = 'city';
    await until(() => all(view, '[part="group-chip"]').length === 1, 'outside change shown');
  });

  it('offers only the panel fields', async () => {
    const view = make({
      data: people,
      groupOptions: { groupPanel: { fields: ['city'] }, groupableFields: [{ field: 'team' }, { field: 'city' }] },
    });
    await until(() => one(view, '[part="group-add"]'), 'panel');
    expect(all(view, 'option')).toHaveLength(2);
  });
});

const words = ['Ana', 'Bea', 'Cal', 'Dan', 'Eve', 'Fay'];
const directory: Row[] = words.flatMap((word, g) =>
  Array.from({ length: 6 }, (_, i) => ({ id: g * 10 + i, initial: word[0], name: word })),
);

describe('F13 index bar', () => {
  const start = async (more: Record<string, unknown> = {}) => {
    const view = make({ data: directory, groupBy: 'initial', groupOptions: { indexBar: { alphabet: ['A', 'B', 'Z', 'E'] } }, ...more }, 200);
    await until(() => all(view, '[part="index-letter"]').length === 4 && heads(view).length, 'bar');
    return view;
  };
  const letter = (view: WarDataView, at: number) => all(view, '[part="index-letter"]')[at]!;

  it('jumps, expands a collapsed group and reports it', async () => {
    const view = await start({ collapsedGroups: ['E'] });
    const jumps = record(view, 'index-jump');
    letter(view, 3).click();
    expect(jumps[0]!['letter']).toBe('E');
    await until(() => keys(view).includes('40'), 'expanded');
    expect(view.scrollTop).toBeGreaterThan(0);
  });

  it('disables empty letters and skips them with the arrows', async () => {
    const view = await start();
    expect(letter(view, 2).getAttribute('aria-disabled')).toBe('true');
    letter(view, 1).focus();
    press(letter(view, 1), 'ArrowDown');
    expect(root(view).activeElement === letter(view, 3)).toBe(true);
    press(letter(view, 3), 'Home');
    expect(root(view).activeElement === letter(view, 0)).toBe(true);
  });

  it('derives the alphabet and follows the scroll', async () => {
    const view = make({ data: directory, groupBy: 'initial', groupOptions: { indexBar: true } }, 200);
    await until(() => all(view, '[part="index-letter"]').length === 6, 'six letters');
    await until(() => letter(view, 0).getAttribute('aria-current'), 'first marked');
    view.scrollTop = one(view, '[part="group-header"][data-key="C"]').getBoundingClientRect().top - view.getBoundingClientRect().top + 5;
    await until(() => letter(view, 2).getAttribute('aria-current') && !letter(view, 0).getAttribute('aria-current'), 'C marked');
  });

  it('answers scrollToIndex asked before its code', async () => {
    const view = make({ data: directory, groupBy: 'initial', groupOptions: { indexBar: true } }, 200);
    const jumps = record(view, 'index-jump');
    view.scrollToIndex('D');
    await until(() => jumps.length, 'jump');
  });
});

const flat: Row[] = [
  { id: 'src', name: 'src' },
  { id: 'app', name: 'app', parent: 'src' },
  { id: 'main', name: 'main', parent: 'app' },
  { id: 'doc', name: 'doc' },
];
const nested: Row[] = [
  { id: 'src', name: 'src', kids: [{ id: 'app', name: 'app', kids: [{ id: 'main', name: 'main' }] }] },
  { id: 'doc', name: 'doc' },
];
const byParent = { idField: 'id', parentIdField: 'parent' };
const shape = (view: WarDataView): string[] =>
  all(view, '[data-war-row]').map((row) => `${row.dataset['key']}:${row.getAttribute('aria-level')}:${row.getAttribute('aria-expanded')}`);

describe('F15 tree', () => {
  it('draws flat and nested data alike, with no toggle on leaves', async () => {
    const a = make({ data: flat, treeData: byParent });
    const b = make({ data: nested, treeData: { childrenField: 'kids', idField: 'id' } });
    for (const view of [a, b]) {
      await until(() => shape(view).length === 2, 'roots');
      expect(all(view, '[part="tree-toggle"]')).toHaveLength(1);
      view.expandItem('src');
      await until(() => shape(view).length === 3, 'open');
    }
    expect(shape(a)).toEqual(shape(b));
  });

  it('reveals a deep item even when asked before the first draw', async () => {
    const view = make({ data: flat, treeData: byParent });
    view.expandToItem('main');
    await until(() => keys(view).includes('main'), 'revealed');
  });

  it('breaks cycles, roots orphans and says so', async () => {
    const warnings: string[] = [];
    const warn = console.warn;
    console.warn = (text: string) => void warnings.push(text);
    try {
      const view = make({ treeData: byParent });
      const errors = record(view, 'tree-error');
      view.data = [{ id: 'p', parent: 'q' }, { id: 'q', parent: 'p' }, { id: 'o', parent: 'none' }];
      await until(() => keys(view).includes('o') && errors.length > 1, 'errors');
      expect(errors.map((e) => e['kind']).sort()).toEqual(['cycle', 'orphan']);
      expect(warnings.join()).toContain('orphan');
    } finally {
      console.warn = warn;
    }
  });
});

describe('F16 lazy children', () => {
  const start = async (loadChildren: (item: Row, context: { signal: AbortSignal }) => Promise<Row[]>) => {
    const view = make({ data: [{ id: 'm', lead: true }], treeData: { ...byParent, hasChildrenField: 'lead', loadChildren } });
    await until(() => one(view, '[part="tree-toggle"]'), 'toggle');
    return view;
  };

  it('loads once, keeps it, and reloads on request', async () => {
    let calls = 0;
    const view = await start(async () => {
      calls++;
      await wait(20);
      return [{ id: 'kid' }];
    });
    view.expandItem('m');
    view.expandItem('m');
    await until(() => keys(view).includes('kid'), 'kid');
    view.collapseItem('m');
    view.expandItem('m');
    await wait(50);
    expect(calls).toBe(1);
    view.reloadChildren('m');
    await until(() => calls === 2, 'again');
  });

  it('aborts on collapse and inserts nothing late', async () => {
    let signal: AbortSignal | undefined;
    const view = await start(async (_, context) => {
      signal = context.signal;
      await wait(40);
      return [{ id: 'late' }];
    });
    view.expandItem('m');
    await until(() => one(view, '[part="tree-loading"]'), 'loading');
    view.collapseItem('m');
    expect(signal!.aborted).toBe(true);
    await wait(80);
    expect(keys(view)).toEqual(['m']);
  });

  it('says when a node turns out empty', async () => {
    const view = await start(() => Promise.resolve([]));
    one(view, '[part="tree-toggle"]').click();
    await until(() => one(view, '[part="tree-empty"]'), 'empty');
    expect(all(view, '[part="tree-toggle"]')).toHaveLength(0);
  });

  it('offers a retry and reports the failure', async () => {
    let calls = 0;
    const view = await start(() => (calls++ ? Promise.resolve([{ id: 'kid' }]) : Promise.reject(new Error('no'))));
    const errors = record(view, 'children-load-error');
    one(view, '[part="tree-toggle"]').click();
    await until(() => one(view, '[part="tree-retry"]'), 'retry');
    expect(errors[0]!['key']).toBe('m');
    one(view, '[part="tree-retry"]').click();
    await until(() => keys(view).includes('kid'), 'kid');
  });
});

describe('F17 detail panels', () => {
  const detail = { mode: 'single', template: () => html`<input />` };
  const start = async (more: Record<string, unknown> = {}) => {
    const view = make({ data: people, detail, ...more });
    await until(() => all(view, '[part="detail-toggle"]').length === 3, 'togglers');
    return view;
  };
  const open = (view: WarDataView) => all(view, '[part="detail"]').filter((el) => el.offsetHeight > 0);

  it('renders on first opening, one at a time', async () => {
    const view = await start();
    expect(all(view, '[part="detail"]')).toHaveLength(0);
    view.openDetail(1);
    view.openDetail(2);
    await view.updateComplete;
    expect(open(view)).toHaveLength(1);
    expect(open(view)[0]!.dataset['detailFor']).toBe('2');
  });

  it('stays with its item over a new order and a grouping', async () => {
    const view = await start();
    view.openDetail(3);
    view.data = [...people].reverse();
    view.groupBy = 'city';
    await until(() => heads(view).length === 2 && open(view).length === 1, 'still open');
    expect(open(view)[0]!.previousElementSibling!.getAttribute('data-key')).toBe('3');
  });

  it('keeps its keys to itself and Escape returns to the item', async () => {
    const view = await start();
    let outside = 0;
    view.addEventListener('keydown', () => outside++);
    one(view, '[part="detail-toggle"]').click();
    await until(() => one(view, '[part="detail"] input'), 'panel');
    press(one(view, '[part="detail"] input'), 'ArrowDown');
    press(one(view, '[part="detail"] input'), 'Escape');
    expect(outside).toBe(0);
    expect(root(view).activeElement === one(view, '[part="detail-toggle"]')).toBe(true);
  });

  it('counts the panel in the virtual height', async () => {
    const data = Array.from({ length: 200 }, (_, id) => ({ id }));
    const view = make({ data, virtual: true, detail: { template: () => html`<div style="height:120px">more</div>` } }, 300);
    await until(() => all(view, '[part="detail-toggle"]').length, 'togglers');
    const before = view.getItemOffset(5);
    view.openDetail(0);
    await until(() => view.getItemOffset(5) - before > 100, 'taller');
  });
});

describe('F18 server groups', () => {
  const server = () => {
    const calls: string[] = [];
    let aborted = 0;
    return {
      calls,
      aborted: () => aborted,
      source: {
        getGroups: async ({ keyPath }: { keyPath: string[] }) => {
          calls.push(`groups ${keyPath.join('/')}`);
          return keyPath.length
            ? [{ key: 'high', count: 2 }]
            : [{ key: 'api', count: 1000000, aggregates: { errors: 12 } }, { key: 'web', count: 3, hasChildren: true }];
        },
        getGroupItems: async (keyPath: string[], params: { offset: number; limit: number; signal: AbortSignal }) => {
          calls.push(`items ${keyPath.join('/')} ${params.offset} ${params.limit}`);
          params.signal.addEventListener('abort', () => aborted++);
          await wait(30);
          return Array.from({ length: Math.min(params.limit, 2) }, (_, i) => ({ id: `${keyPath.join('/')}-${params.offset + i}` }));
        },
      },
    };
  };
  const toggle = (view: WarDataView, at: number) => all(view, '[part="group-header"] button')[at]!;

  it('asks for headers only, then pages in order with server counts', async () => {
    const api = server();
    const view = make({ groupDataSource: api.source, groupPageSize: 2 });
    await until(() => heads(view).length === 2, 'headers');
    expect(api.calls).toEqual(['groups ']);
    expect(toggle(view, 0).textContent).toContain('(1,000,000)');
    expect(toggle(view, 0).textContent).toContain('errors: 12');
    toggle(view, 0).click();
    await until(() => keys(view).length === 2, 'page one');
    const more = one(view, '[part="group-more"]');
    more.click();
    more.click();
    await until(() => keys(view).length === 4, 'page two');
    expect(api.calls).toEqual(['groups ', 'items api 0 2', 'items api 2 2']);
    expect(toggle(view, 0).textContent).toContain('(1,000,000)');
  });

  it('asks for subgroups under their parent', async () => {
    const api = server();
    const view = make({ groupDataSource: api.source });
    await until(() => heads(view).length === 2, 'headers');
    toggle(view, 1).click();
    await until(() => heads(view).length === 3, 'subgroup');
    expect(api.calls).toContain('groups web');
    view.expandLazyGroup(['web', 'high']);
    await until(() => keys(view).length === 2, 'its items');
  });

  it('aborts and asks again when the sort changes', async () => {
    const api = server();
    const view = make({ groupDataSource: api.source, groupPageSize: 2 });
    await until(() => heads(view).length === 2, 'headers');
    toggle(view, 0).click();
    await view.updateComplete;
    view.sortBy('id', 'desc');
    await until(() => api.calls.filter((c) => c === 'groups ').length === 2 && keys(view).length === 2, 'refetched');
    expect(api.aborted()).toBe(1);
  });
});

const parcels = (count: number): Row[] =>
  Array.from({ length: count }, (_, id) => ({ id, hub: id < count / 2 ? 'north' : 'south', tall: id % 7 === 0 }));

describe('F19 virtualized groups', () => {
  const start = async (count: number, more: Record<string, unknown> = {}) => {
    const view = make({ data: parcels(count), groupBy: 'hub', virtualize: { overscan: 3 }, ...more }, 300);
    await until(() => keys(view).length, 'rows');
    await wait(60);
    return view;
  };

  it('keeps only the window, with the ARIA of the whole set', async () => {
    const view = await start(5000, { stickyGroupHeaders: true });
    const drawn = () => all(view, '[data-virtual]').length;
    expect(drawn() < 25).toBe(true);
    expect(one(view, '[role="grid"]').getAttribute('aria-rowcount')).toBe('5002');
    view.scrollTop = 20000;
    await until(() => !keys(view).includes('0'), 'moved');
    await wait(80);
    expect(drawn() < 30).toBe(true);
    const row = all(view, '[data-war-row]')[2]!;
    expect(row.getAttribute('aria-setsize')).toBe('2500');
    expect(Number(row.getAttribute('aria-rowindex'))).toBeGreaterThan(100);
  });

  it('collapses 50k rows quickly', async () => {
    const view = await start(100000);
    const began = performance.now();
    one(view, '[part="group-header"] button').click();
    await view.updateComplete;
    const took = performance.now() - began;
    await until(() => keys(view)[0] === '50000', 'collapsed');
    console.log(`collapse ${Math.round(took)} ms`);
    expect(took < 100).toBe(true);
  });

  it('jumps to a group and to an item under the pinned header', async () => {
    const view = await start(2000, { stickyGroupHeaders: true });
    const top = () => view.getBoundingClientRect().top;
    view.scrollToGroup(['south']);
    await until(() => heads(view).includes('south'), 'south drawn');
    await wait(100);
    expect(Math.abs(one(view, '[data-key="south"][part="group-header"]').getBoundingClientRect().top - top()) < 60).toBe(true);
    view.scrollToGroupItem(1500);
    await until(() => keys(view).includes('1500'), 'item drawn');
    await wait(100);
    const at = one(view, '[data-war-row][data-key="1500"]').getBoundingClientRect().top - top();
    expect(at > 0 && at < 120).toBe(true);
  });

  it('measures rows of different heights and holds still', async () => {
    const view = await start(2000, {
      itemTemplate: (item: Row) => html`<div style="height:${item['tall'] ? 90 : 30}px">${item['id']}</div>`,
    });
    view.scrollTop = 30000;
    await wait(200);
    const first = () => all(view, '[data-war-row]').find((row) => row.getBoundingClientRect().top >= view.getBoundingClientRect().top)!;
    view.scrollTop -= 100;
    await wait(200);
    const key = first().dataset['key'];
    const at = first().getBoundingClientRect().top;
    await wait(200);
    expect(first().dataset['key']).toBe(key);
    expect(Math.abs(first().getBoundingClientRect().top - at) < 2).toBe(true);
  });
});

describe('F22 grouped export', () => {
  const data: Row[] = [
    { id: 1, team: 'a', name: '=1+1', cost: 2 },
    { id: 2, team: 'a', name: 'x,"y"', cost: 3 },
    { id: 3, team: 'b', name: 'z', cost: 5 },
  ];
  const groupOptions = { groupAggregates: [{ field: 'cost', fn: 'sum' }] };
  const start = async (more: Record<string, unknown> = {}) => {
    const view = make({ data, groupBy: 'team', groupOptions, ...more });
    await until(() => heads(view).length === 2, 'groups');
    return view;
  };

  it('writes levels and subtotals, escaped and neutralised', async () => {
    const view = await start({ collapsedGroups: ['b'] });
    const csv = view.exportGroupedView({ format: 'csv', includeCollapsed: false });
    expect(csv).toMatch(/^level,type,label,count/);
    expect(csv).toContain("'=1+1");
    expect(csv).toContain('"x,""y"""');
    expect(csv).toContain('0,group,b,1,5');
    expect(csv).not.toContain(',z,');
  });

  it('round-trips the view state into a second list', async () => {
    const first = await start({ collapsedGroups: ['a'] });
    first.sortBy('name', 'desc');
    first.searchText = 'z';
    await first.updateComplete;
    const second = make({ data, groupOptions });
    const changes = record(second, 'view-state-change');
    second.setViewState(first.getViewState()!);
    await until(() => changes.length && heads(second).join() === heads(first).join(), 'same groups');
    await wait(50);
    expect(keys(second)).toEqual(keys(first));
    expect(second.getViewState()).toEqual(first.getViewState());
  });
});
