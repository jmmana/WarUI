import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';
import { restorePersisted } from './statepersist.js';

type Props = Record<string, unknown>;

async function mount(props: Props = {}): Promise<WarDataView> {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    selectionMode: 'multiple',
    stateOptions: {},
    rowColumns: [{ field: 'id' }, { field: 'name' }],
    data: [
      { id: 1, name: 'b' },
      { id: 2, name: 'c' },
      { id: 3, name: 'a' },
    ],
    ...props,
  });
  document.body.append(element);
  await vi.waitFor(() => expect(element.getExportRowCount()).toBe(3), { timeout: 5000 });
  await element.updateComplete;
  return element;
}

const lines = (element: WarDataView, options: Props = {}) =>
  element.exportData(options)!.content.split('\r\n');

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('DATA-A12 state, export and persistence', () => {
  it('DATA-A12-F01 versions the state and takes a part of it', async () => {
    const element = await mount();
    expect(element.getState().schemaVersion).toBe(1);
    element.setState({ sort: [{ field: 'name', direction: 'asc' }] } as never);
    expect(element.getSort()).toEqual([{ field: 'name', direction: 'asc' }]);
  });

  it('DATA-A12-F02 keeps column order, width and visibility, and can be strict', async () => {
    const element = await mount();
    element.rowColumns = [{ field: 'name', width: '9rem' }, { field: 'id', hidden: true }];
    const saved = element.getState({ include: ['layout'] });
    expect(saved.layout!.columns).toEqual([
      { field: 'name', width: '9rem' },
      { field: 'id', hidden: true },
    ]);
    element.rowColumns = [{ field: 'id' }, { field: 'name' }, { field: 'new' }];
    element.setState(saved);
    expect(element.rowColumns.map((column) => column.field)).toEqual(['name', 'id', 'new']);
    element.stateOptions = { strictSlices: true };
    expect(() => element.getState({ include: ['sort'], exclude: ['page'] })).toThrow('not both');
  });

  it('DATA-A12-F03 restores before the first drawing and drops a corrupt value', async () => {
    localStorage.setItem(
      'war-data-view-state:a',
      JSON.stringify({ version: 1, state: { v: 1, selection: { keys: [2] } } }),
    );
    const element = await mount({ stateOptions: { persistence: { key: 'a' } } });
    expect(element.selectedKeys).toEqual([2]);
    localStorage.setItem('war-data-view-state:b', '{nope');
    const errors: unknown[] = [];
    const other = document.createElement('war-data-view');
    other.addEventListener('war-persist-error', (event) => errors.push((event as CustomEvent).detail));
    Object.assign(other, { keyField: 'id', data: [], stateOptions: { persistence: { key: 'b' } } });
    document.body.append(other);
    await vi.waitFor(() => expect(errors).toHaveLength(1), { timeout: 5000 });
    expect(localStorage.getItem('war-data-view-state:b')).toBeNull();
  });

  it('DATA-A12-F03 keeps the name statepersist exported in 2.0.0', async () => {
    const element = await mount({ stateOptions: { persistence: { key: 'r' } } });
    localStorage.setItem(
      'war-data-view-state:r',
      JSON.stringify({ version: 1, state: { v: 1, selection: { keys: [3] } } }),
    );
    expect(await restorePersisted(element)).toBe(true);
    expect(element.selectedKeys).toEqual([3]);
  });

  it('DATA-A12-F04 lets a listener change the rows and announces the export', async () => {
    const element = await mount();
    element.addEventListener(
      'war-before-export',
      (event) => {
        const detail = (event as CustomEvent<{ rows: unknown[][] }>).detail;
        detail.rows = detail.rows.slice(1);
      },
      { once: true },
    );
    expect(element.exportData()!.rowCount).toBe(2);
    await vi.waitFor(() =>
      expect(element.shadowRoot!.querySelector('[part="announcer-polite"]')!.textContent).toBe(
        'Exported 2 rows to CSV',
      ),
    );
  });

  it('DATA-A12-F06 keeps the sort in every scope and leaves hidden columns out', async () => {
    const element = await mount();
    element.setSort({ field: 'name', direction: 'asc' });
    element.rowColumns = [{ field: 'name' }, { field: 'id', hidden: true }];
    element.selectedKeys = [2, 3];
    await element.updateComplete;
    expect(lines(element, { scope: 'selection' })).toEqual(['name', 'a', 'c']);
    expect(lines(element, { scope: 'all' })).toEqual(['name', 'a', 'b', 'c']);
    expect(lines(element, { columns: 'all' })[0]).toBe('name,id');
  });

  it('DATA-A12-F08 quotes tabs and line breaks, and lets a listener change the rows', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    const element = await mount({ stateOptions: { clipboard: { formats: ['text'] } } });
    element.selectedKeys = [1];
    element.addEventListener('war-before-copy', (event) => {
      (event as CustomEvent<{ rows: unknown[][] }>).detail.rows = [['x\ty', '"z"']];
    });
    const result = await element.copySelection({ includeHeaders: false });
    expect(result!.text).toBe('"x\ty"\t"""z"""');
    expect(writeText).toHaveBeenCalledWith(result!.text);
  });
});
