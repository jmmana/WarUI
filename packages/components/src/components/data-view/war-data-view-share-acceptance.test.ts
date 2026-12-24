import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

async function mount(validation: Record<string, unknown>): Promise<WarDataView> {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    stateOptions: { validation },
    rowColumns: [{ field: 'id' }, { field: 'name' }, { field: 'salary', hidden: true }],
    facets: [{ id: 'pay', field: 'salary', type: 'range' }],
    data: [{ id: 1, name: 'a', salary: 5 }, { id: 2, name: 'b', salary: 9 }],
  });
  document.body.append(element);
  await vi.waitFor(() => expect(element.getExportRowCount()).toBe(2), { timeout: 5000 });
  await element.updateComplete;
  return element;
}

const createLink = (state: unknown): string =>
  `http://localhost/?view=j.${btoa(typeof state === 'string' ? state : JSON.stringify(state)).replaceAll('=', '')}`;

const listen = (element: WarDataView): string[] => {
  const reasons: string[] = [];
  element.addEventListener('war-state-rejected', (event) => reasons.push(...(event as CustomEvent<{ reasons: string[] }>).detail.reasons));
  return reasons;
};

afterEach(() => document.body.replaceChildren());

describe('DATA-A12-F22 untrusted state', () => {
  it('drops filters on columns that are not allowed, wrong shapes and deep trees', async () => {
    const element = await mount({ allowedColumns: ['id', 'name'] });
    const reasons = listen(element);
    let deep: unknown = { field: 'name', operator: 'contains', value: 'a' };
    for (let level = 0; level < 9; level++) deep = { logic: 'and', filters: [deep] };
    await element.applyShareLink(
      createLink({ v: 1, sort: 'name', filters: { search: '', facets: { pay: { min: 6 } }, expression: deep } }),
    );
    await element.updateComplete;
    expect(element.visibleKeys()).toEqual([1, 2]);
    expect(element.facetState).toEqual({});
    expect(reasons.sort()).toEqual([
      'filter expression is not allowed or too large',
      'filter on a column that is not allowed',
      'sort has the wrong shape',
    ]);
    await vi.waitFor(() => expect(element.renderRoot.textContent).toContain('could not be applied'));
  });

  it('refuses prototype keys and a newer version, and everything when strict', async () => {
    const element = await mount({ strict: true, maxPageSize: 10 });
    const reasons = listen(element);
    await element.applyShareLink(createLink('{"v":1,"filters":{"search":"a","facets":{"__proto__":{"polluted":1}}}}'));
    await element.updateComplete;
    expect(Object.keys(element.facetState ?? {})).toEqual([]);
    expect(({} as { polluted?: number }).polluted).toBeUndefined();
    expect(element.searchText).toBe('a');
    expect(await element.applyShareLink(createLink({ v: 2 }))).toBe(false);
    expect(await element.applyShareLink(createLink({ v: 1, page: { page: 1, pageSize: 500 }, filters: { search: 'b' } }))).toBe(false);
    expect(element.searchText).toBe('a');
    expect(reasons).toEqual(['made by a newer version', 'pageSize above 10']);
  });
});
