import { expect, it, vi } from 'vitest';
import { GridConfigError } from './create-grid.js';
import { createTreeColumn } from './tree-column.js';
import { createTreeData } from './tree-data.js';

type N = { id: string; name: string; children?: N[] };
const data = (): N[] => [
  {
    id: 'a',
    name: 'A',
    children: [
      { id: 'a1', name: 'A1', children: [{ id: 'a11', name: 'A11' }] },
      { id: 'a2', name: 'A2' },
    ],
  },
  { id: 'b', name: 'B' },
];
const make = (extra = {}) => {
  const tree = createTreeData<N>({
    rowData: data(),
    getRowId: (r) => r.id,
    defaultExpanded: true,
  });
  const col = createTreeColumn(tree, {
    columns: ['name', 'other'],
    ...extra,
  });
  return { tree, col };
};
const cell = (c: ReturnType<typeof make>['col'], id: string, col = 'name') => {
  const el = document.createElement('div');
  c.renderCell(el, id, col, id.toUpperCase());
  return el;
};

it('indents by depth times treeIndent', () => {
  const { col } = make({ treeIndent: 20 });
  expect(col.getCellModel('a11')?.indent).toBe(40);
  expect(cell(col, 'a11').dataset.treeIndent).toBe('40');
  col.setTreeIndent(30);
  expect(col.getIndent(3)).toBe(60);
  expect(() => col.setTreeIndent(-1)).toThrow(GridConfigError);
});

it('keeps leaf text aligned through a placeholder', () => {
  const { col } = make();
  const leaf = cell(col, 'a2');
  const parent = cell(col, 'a1');
  expect(leaf.querySelector('[data-tree-toggle=leaf]')).not.toBeNull();
  expect(parent.querySelector('[data-tree-toggle=true]')?.textContent).toBe(
    '\u25BE',
  );
  const off = make({ leafIndentPlaceholder: false });
  expect(cell(off.col, 'a2').querySelector('[data-tree-toggle]')).toBeNull();
});

it('swaps icons with the expanded state and the icon set', () => {
  const { tree, col } = make({ treeIcons: 'plus-minus' });
  expect(cell(col, 'a').textContent).toContain('\u2212');
  tree.collapse('a');
  expect(cell(col, 'a').textContent).toContain('+');
  expect(col.getAriaExpanded('a')).toBe('false');
  expect(col.getAriaExpanded('b')).toBeUndefined();
  col.setTreeIcons({ expanded: 'v', collapsed: '>', leaf: '.' });
  expect(col.getCellModel('b')?.icon).toBe('.');
  expect(() => col.setTreeIcons('x' as never)).toThrow(GridConfigError);
});

it('mirrors the direction and icon', () => {
  const { tree, col } = make({ direction: 'rtl' });
  tree.collapse('a');
  const el = cell(col, 'a');
  expect(el.dir).toBe('rtl');
  expect(el.textContent).toContain('\u25C2');
});

it('draws guides with a last-child connector', () => {
  const { col } = make({ showTreeLines: true });
  expect(col.getCellModel('a1')?.guides).toEqual([{ column: 1, kind: 'tee' }]);
  expect(col.getCellModel('a2')?.guides).toEqual([
    { column: 1, kind: 'elbow' },
  ]);
  expect(col.getCellModel('a11')?.guides).toEqual([
    { column: 1, kind: 'through' },
    { column: 2, kind: 'elbow' },
  ]);
  expect(cell(col, 'a2').querySelectorAll('[data-tree-line]').length).toBe(2);
  const plain = make();
  expect(cell(plain.col, 'a2').querySelector('[data-tree-line]')).toBeNull();
});

it('moves to another column and falls back when hidden', () => {
  const { col } = make();
  col.setTreeColumn('other');
  expect(cell(col, 'a', 'name').dataset.treeIndent).toBeUndefined();
  expect(cell(col, 'a', 'other').dataset.treeIndent).toBe('0');
  col.setHiddenColumns(['other']);
  expect(col.getEffectiveTreeColumn()).toBe('name');
  expect(() => col.setTreeColumn('zz')).toThrow(GridConfigError);
});

it('passes level, expanded and hasChildren to a custom renderer', () => {
  const treeCellRenderer = vi.fn((p: { text: string }, el: HTMLElement) => {
    el.textContent = `<${p.text}>`;
  });
  const { col } = make({ treeCellRenderer });
  const el = cell(col, 'a1');
  expect(el.textContent).toBe('<A1>');
  expect(treeCellRenderer.mock.calls[0]?.[0]).toMatchObject({
    level: 2,
    expanded: true,
    hasChildren: true,
    indent: 20,
  });
  const broken = make({
    treeCellRenderer: () => {
      throw new Error('x');
    },
  });
  const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  expect(cell(broken.col, 'a').textContent).toContain('A');
  spy.mockRestore();
});

it('toggles through the tree data', () => {
  const { tree, col } = make();
  col.toggle('a');
  expect(tree.isExpanded('a')).toBe(false);
});
