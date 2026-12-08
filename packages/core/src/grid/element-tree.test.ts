import { afterEach, expect, it } from 'vitest';
import type { WarGridTreeExpandChangeDetail } from './element-tree.js';
import { defineWarGrid, type WarGridElement } from './element.js';

const tag = defineWarGrid();
const rows = [
  { id: 'a', name: 'Root A', size: 0 },
  { id: 'a1', parentId: 'a', name: 'Child A1', size: 3 },
  { id: 'a2', parentId: 'a', name: 'Child A2', size: 4 },
  { id: 'b', name: 'Root B', size: 0 },
  { id: 'b1', parentId: 'b', name: 'Child B1', size: 5 },
];
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 20));
const make = (treeData: WarGridElement['treeData'] = {}) => {
  const el = document.createElement(tag) as WarGridElement;
  el.columns = [
    { id: 'name', header: 'Name' },
    { id: 'size', header: 'Size', aggregate: 'sum' },
  ];
  el.rowData = rows;
  el.treeData = {
    getParentId: (row) => row['parentId'] as string | undefined,
    defaultExpandedLevel: 0,
    ...treeData,
  };
  document.body.append(el);
  return el;
};
const lines = (el: Element) => el.querySelectorAll('[role=row][data-row]');

afterEach(() => document.body.replaceChildren());

it('draws a treegrid with levels, aggregates and a toggle', async () => {
  const el = make();
  expect(el.querySelector('[role=treegrid]')).not.toBeNull();
  expect(lines(el)).toHaveLength(2);
  expect(lines(el)[0]?.getAttribute('aria-level')).toBe('1');
  expect(el.textContent).toContain('7');
  const seen: WarGridTreeExpandChangeDetail[] = [];
  el.addEventListener('war-tree-expand-change', (event) =>
    seen.push((event as CustomEvent<WarGridTreeExpandChangeDetail>).detail),
  );
  el.querySelector<HTMLButtonElement>('button.wg-toggle')!.click();
  await flush();
  expect(lines(el)).toHaveLength(4);
  expect(seen[0]).toMatchObject({ rowId: 'a', expanded: true, level: 1 });
  el.treeApi!.collapseAll();
  await flush();
  expect(lines(el)).toHaveLength(2);
});

it('uses translated texts and cascades checkbox selection', async () => {
  const el = make({
    checkboxes: true,
    defaultExpandedLevel: 2,
    texts: {
      collapse: (label) => `Cerrar ${label}`,
      select: (l) => `Elegir ${l}`,
    },
  });
  expect(el.querySelector('button.wg-toggle')?.getAttribute('aria-label')).toBe(
    'Cerrar Root A',
  );
  const box = el.querySelector<HTMLInputElement>('input[type=checkbox]')!;
  expect(box.getAttribute('aria-label')).toBe('Elegir Root A');
  box.click();
  await flush();
  expect(el.treeApi!.getSelectionState('a1')).toBe('all');
});

it('filters rows through filterModel while keeping ancestors', async () => {
  const el = make({ defaultExpandedLevel: 2 });
  el.quickFilter = 'b1';
  await flush();
  expect(el.textContent).toContain('Root B');
  expect(el.textContent).not.toContain('Root A');
});

it('opens a detail panel under a row, with or without a tree', async () => {
  const el = document.createElement(tag) as WarGridElement;
  el.rowData = rows.filter((row) => !row.parentId);
  el.detail = {
    render: (container, { rowId }) => {
      container.textContent = `detail of ${rowId}`;
    },
  };
  document.body.append(el);
  expect(el.querySelector('[role=grid]')).not.toBeNull();
  el.detailApi!.expand('a');
  await flush();
  expect(el.textContent).toContain('detail of a');
  el.detailApi!.collapse('a');
  await flush();
  expect(el.textContent).not.toContain('detail of a');
});

it('reports grouping combined with a tree as war-error', () => {
  const el = document.createElement(tag) as WarGridElement;
  let message = '';
  el.addEventListener('war-error', (event) => {
    message = (event as CustomEvent<{ message: string }>).detail.message;
  });
  el.rowData = rows;
  el.treeData = {};
  el.grouping = { groupBy: ['name'] };
  document.body.append(el);
  expect(message).toContain('grouping cannot be combined');
});
