import { afterEach, expect, it } from 'vitest';
import { createFilterStore } from './filter-kit.js';
import { defineWarGrid, type WarGridElement } from './element.js';

const tag = defineWarGrid();
const rows = Array.from({ length: 45 }, (_, i) => ({
  id: i + 1,
  name: i % 3 ? `Other ${i}` : `Match ${i}`,
  price: i,
}));
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 20));
const make = (props: Partial<WarGridElement> = {}) => {
  const el = document.createElement(tag) as WarGridElement;
  el.rowData = rows;
  Object.assign(el, props);
  document.body.append(el);
  return el;
};
const lines = (el: Element) => el.querySelectorAll('[role=row][data-row]');

afterEach(() => document.body.replaceChildren());

it('translates the pager button names and status', () => {
  const el = make({
    pageSize: 10,
    viewOptions: {
      texts: {
        pagerFirst: 'Primera',
        pagerPrevious: 'Anterior',
        pagerNext: 'Siguiente',
        pagerLast: 'Última',
        pagerButton: (name) => `Página: ${name}`,
        pagerStatus: ({ pageIndex, pageCount }) =>
          `Página ${pageIndex + 1} de ${pageCount}`,
      },
    },
  });
  const buttons = [...el.querySelectorAll('.wg-pager button')];
  expect(buttons.map((b) => b.textContent)).toEqual([
    'Primera',
    'Anterior',
    'Siguiente',
    'Última',
  ]);
  expect(buttons[2]?.getAttribute('aria-label')).toBe('Página: Siguiente');
  expect(el.querySelector('.wg-pager [role=status]')?.textContent).toBe(
    'Página 1 de 5',
  );
});

it('keeps the English names by default', () => {
  const el = make({ pageSize: 10 });
  expect(el.querySelector('.wg-pager button')?.getAttribute('aria-label')).toBe(
    'First page',
  );
});

it('turns paging on with the pagination property and exposes the kit', () => {
  const el = make({ pagination: { paginationPageSize: 20 } });
  expect(el.paginationApi?.getPageCount()).toBe(3);
  expect(el.querySelector('.wg-pager')).not.toBeNull();
});

it('filters with a typed filter store and reports war-filter-change', async () => {
  const el = make({ filters: {} });
  const seen: number[] = [];
  el.addEventListener('war-filter-change', (event) =>
    seen.push((event as CustomEvent<{ rowCount: number }>).detail.rowCount),
  );
  expect(el.filterApi).toBeDefined();
  el.filterApi!.setColumn('price', {
    field: 'price',
    type: 'number',
    op: 'greaterThan',
    value: 39,
  });
  await flush();
  expect(el.api!.getRowCount()).toBe(5);
  expect(seen.at(-1)).toBe(5);
  el.filterApi!.clear();
  await flush();
  expect(el.api!.getRowCount()).toBe(45);
});

it('has the same store type as createFilterStore', () => {
  const el = make({ filters: {} });
  expect(Object.keys(el.filterApi!).sort()).toEqual(
    Object.keys(createFilterStore({})).sort(),
  );
});
