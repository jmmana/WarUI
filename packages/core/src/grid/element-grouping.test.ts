import { afterEach, expect, it } from 'vitest';
import type { WarGridGroupChangeDetail } from './element-grouping.js';
import { defineWarGrid, type WarGridElement } from './element.js';

const tag = defineWarGrid();
const rows = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  region: ['North', 'South'][i % 2]!,
  rep: ['Ada', 'Bo', 'Cy'][i % 3]!,
  units: i + 1,
}));
const make = (
  grouping: WarGridElement['grouping'] = { groupBy: ['region'] },
) => {
  const el = document.createElement(tag) as WarGridElement;
  el.columns = [
    { id: 'region', header: 'Region' },
    { id: 'rep', header: 'Rep' },
    { id: 'units', header: 'Units', aggregate: 'sum' },
  ];
  el.rowData = rows;
  el.grouping = grouping;
  document.body.append(el);
  return el;
};
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 20));
const lines = (el: Element) => el.querySelectorAll('[role=row][data-row]');

afterEach(() => document.body.replaceChildren());

it('draws group rows with aggregates and no leaf rows while collapsed', () => {
  const el = make({ groupBy: ['region'], defaultExpanded: false });
  expect(el.groupingApi?.getGroupBy()).toEqual(['region']);
  expect(lines(el)).toHaveLength(2);
  expect(el.textContent).toContain('North (6)');
  expect(el.textContent).toContain('36');
});

it('expands and collapses through the toggle and the kit, with events', async () => {
  const el = make({ groupBy: ['region'], defaultExpanded: false });
  const seen: unknown[] = [];
  el.addEventListener('war-group-expand-change', (event) =>
    seen.push((event as CustomEvent).detail),
  );
  el.querySelector<HTMLButtonElement>('button.wg-toggle')!.click();
  await flush();
  expect(lines(el)).toHaveLength(8);
  expect(seen).toEqual([{ path: ['North'], expanded: true }]);
  el.groupingApi!.collapseAll();
  await flush();
  expect(lines(el)).toHaveLength(2);
});

it('regroups and reports war-group-change', async () => {
  const el = make();
  const seen: string[][] = [];
  el.addEventListener('war-group-change', (event) =>
    seen.push([
      ...(event as CustomEvent<WarGridGroupChangeDetail>).detail.groupBy,
    ]),
  );
  el.groupingApi!.setGroupBy(['rep']);
  await Promise.resolve();
  expect(seen).toEqual([['rep']]);
  expect(el.textContent).toContain('Ada (4)');
});

it('uses translated toggle texts and a custom group renderer', () => {
  const el = make({
    groupBy: ['region'],
    defaultExpanded: false,
    texts: { expand: (label) => `Abrir ${label}` },
    renderGroup: (host, row) => {
      if (row.kind !== 'group') return false;
      host.textContent = `custom ${row.label}`;
      return true;
    },
  });
  expect(el.textContent).toContain('custom North');
  const plain = make({
    groupBy: ['region'],
    defaultExpanded: false,
    texts: { expand: (label) => `Abrir ${label}` },
  });
  expect(
    plain.querySelector('button.wg-toggle')?.getAttribute('aria-label'),
  ).toBe('Abrir North');
});

it('filters the leaf rows through filterModel while grouped', async () => {
  const el = make({ groupBy: ['region'], defaultExpanded: true });
  el.filterModel = { rep: 'ada' };
  await flush();
  expect(el.textContent).toContain('North (2)');
  expect(el.textContent).toContain('South (2)');
});

it('goes back to a flat grid when grouping is removed', () => {
  const el = make();
  el.grouping = undefined;
  expect(el.groupingApi).toBeUndefined();
  expect(lines(el).length).toBe(12);
});
