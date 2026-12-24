import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';
import type { WarDataViewRowColumn } from './types.js';

type Props = Record<string, unknown>;

const KEY = 'war-data-view-state:c';
const given = (): WarDataViewRowColumn[] => [
  { field: 'id', width: '80px' },
  { field: 'name', width: '9rem' },
  { field: 'secret', hidden: true },
];

async function mount(props: Props = {}, persistence: Props = { columns: true }): Promise<WarDataView> {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    stateOptions: { persistence: { key: 'c', debounceMs: 0, ...persistence } },
    rowColumns: given(),
    data: [{ id: 1, name: 'a', secret: 's' }],
    ...props,
  });
  document.body.append(element);
  await vi.waitFor(() => expect(element.getExportRowCount()).toBe(1), { timeout: 5000 });
  await element.updateComplete;
  return element;
}

const store = (layout: Props) =>
  localStorage.setItem(KEY, JSON.stringify({ version: 1, state: { v: 1, layout } }));
const stored = () =>
  (JSON.parse(localStorage.getItem(KEY) ?? 'null') as { state: { layout?: Props } } | null)?.state.layout;
const view = (element: WarDataView) =>
  element.rowColumns.map(({ field, width, hidden }) => `${field}:${width ?? ''}${hidden ? ':hidden' : ''}`);
const set = async (element: WarDataView, rowColumns: WarDataViewRowColumn[]) => {
  element.rowColumns = rowColumns;
  await element.updateComplete;
};

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('DATA-A12-F03 columns in automatic persistence', () => {
  it('writes no columns unless asked, also with layout included', async () => {
    const element = await mount({}, { include: ['layout'] });
    await set(element, [{ field: 'id', width: '10px' }, given()[1]!, given()[2]!]);
    await vi.waitFor(() => expect(stored()).toBeDefined());
    expect(stored()).toEqual({ layout: element.layout, density: element.density });
    expect(element.getState().layout!.columns![0]).toEqual({ field: 'id', width: '10px' });
  });

  it('keeps only what changed, so a new width of another column wins', async () => {
    const element = await mount();
    const [id, name, secret] = given();
    await set(element, [{ ...id!, width: '120px' }, name!, secret!]);
    await vi.waitFor(() => expect(stored()?.columns).toEqual([{ field: 'id', width: '120px' }]));
    expect(stored()!.columnOrder).toBeUndefined();
    element.remove();
    const next = await mount({ rowColumns: [id, { ...name!, width: '20rem' }, secret, { field: 'new' }] });
    expect(view(next)).toEqual(['id:120px', 'name:20rem', 'secret::hidden', 'new:']);
  });

  it('lets a release change a width the user never touched', async () => {
    const element = await mount();
    element.selectedKeys = [1];
    await vi.waitFor(() => expect(stored()).toBeDefined());
    expect(stored()!.columns).toBeUndefined();
    element.remove();
    const next = await mount({ rowColumns: [{ field: 'id', width: '200px' }] });
    expect(view(next)).toEqual(['id:200px']);
  });

  it('puts the kept values back on a new equal array, in one render, and lets a different one win', async () => {
    store({ columns: [{ field: 'id', width: '120px' }, { field: 'gone', width: '1px' }], columnOrder: ['name', 'gone', 'id'] });
    const element = await mount();
    const restored = ['name:9rem', 'id:120px', 'secret::hidden'];
    expect(view(element)).toEqual(restored);
    let renders = 0;
    element.addController({ hostUpdated: () => void renders++ });
    for (let turn = 0; turn < 3; turn++) {
      await set(element, given());
      expect(view(element)).toEqual(restored);
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(renders).toBeLessThanOrEqual(6);
    await set(element, [{ field: 'id', width: '50px' }, given()[1]!, given()[2]!]);
    expect(view(element)).toEqual(['id:50px', 'name:9rem', 'secret::hidden']);
  });

  it('forgets them with clearPersistedState', async () => {
    store({ columns: [{ field: 'id', width: '120px' }] });
    const element = await mount();
    await element.clearPersistedState();
    await set(element, given());
    expect(view(element)[0]).toBe('id:80px');
  });
});

describe('DATA-A12 columns from outside', () => {
  const outside = [
    { field: 'id', width: 'url(x);margin:0', hidden: true },
    { field: 'name', width: '12ch' },
    { field: 'secret', hidden: false },
  ];
  const held = ['id:80px:hidden', 'name:12ch', 'secret::hidden'];
  const state = { v: 1, layout: { columns: outside } };
  const open = { validation: { allowedColumns: ['secret'] } };

  it('lets a stored state hide but not show, and takes only a plain width', async () => {
    store({ columns: outside });
    expect(view(await mount())).toEqual(held);
    document.body.replaceChildren();
    store({ columns: outside });
    const allowed = await mount({ stateOptions: { persistence: { key: 'c', columns: true }, ...open } });
    expect(view(allowed)[2]).toBe('secret:');
  });

  it('lets a state show what a state hid, and not what the app hides afterwards', async () => {
    const element = await mount({ stateOptions: {} });
    const columns = (hidden: boolean) => ({
      layout: { columns: [{ field: 'id', width: '80px' }, { field: 'name', width: '9rem', hidden }] },
    });
    const apply = async (hidden: boolean) => {
      element.setState(columns(hidden) as never);
      await element.updateComplete;
      return view(element)[1];
    };
    expect(await apply(false)).toBe('name:9rem');
    expect(await apply(true)).toBe('name:9rem:hidden');
    expect(await apply(false)).toBe('name:9rem');
    await apply(true);
    await set(element, given());
    await set(element, [given()[0]!, { ...given()[1]!, hidden: true }, given()[2]!]);
    expect(await apply(false)).toBe('name:9rem:hidden');
  });

  it('lets a saved view and a kept column be shown again', async () => {
    store({ columns: [{ field: 'name', hidden: true }] });
    const element = await mount({ stateOptions: { persistence: { key: 'c', columns: true, debounceMs: 0 }, savedViews: { key: 'c' } } });
    expect(view(element)[1]).toBe('name:9rem:hidden');
    const hidden = element.saveView('hidden')!;
    element.setState({ layout: { columns: [{ field: 'id', width: '80px' }, { field: 'name', width: '9rem' }] } } as never);
    const shown = element.saveView('shown')!;
    for (const [id, text] of [[hidden, 'name:9rem:hidden'], [shown, 'name:9rem']] as const) {
      element.applyView(id);
      await element.updateComplete;
      expect(view(element)[1]).toBe(text);
    }
  });

  it.each(['setState', 'applyShareLink', 'url'])('holds %s to the same rules', async (way) => {
    const run = async (extra: Props) => {
      const url = new URL(location.href);
      url.search = '';
      if (way === 'url') url.searchParams.set('dv.state', JSON.stringify(state));
      history.replaceState(null, '', url);
      const element = await mount({ stateOptions: { ...(way === 'url' ? { persistence: { storage: 'url' } } : {}), ...extra } });
      if (way === 'setState') element.setState(state as never);
      if (way === 'applyShareLink') {
        url.searchParams.set('view', `j.${btoa(JSON.stringify(state)).replace(/=+$/, '')}`);
        await element.applyShareLink(url.toString());
      }
      await vi.waitFor(() => expect(view(element)[1]).toBe('name:12ch'));
      element.remove();
      history.replaceState(null, '', location.pathname);
      return view(element);
    };
    expect(await run({})).toEqual(held);
    expect((await run(open))[2]).toBe('secret:');
  });
});
