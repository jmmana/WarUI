import { createTreeData } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const tree = createTreeData({
  rowData,
  treeDataMode: 'nested',
  childrenField: 'children',
  getRowId: (row) => row.id,
});
tree.toggle('1');`;

type Account = { id: string; name: string; [key: string]: unknown };

function generate(depth: number, field: string): Account[] {
  const branching = [4, 3, 2, 2, 2];
  const make = (prefix: string, level: number, count: number): Account[] =>
    Array.from({ length: count }, (_, i) => {
      const id = prefix ? `${prefix}.${i + 1}` : String(i + 1);
      const node: Account = { id, name: `Account ${id}` };
      if (level < depth)
        node[field] = make(id, level + 1, branching[level] ?? 2);
      return node;
    });
  return make('', 1, branching[0] ?? 4);
}

export default {
  featureId: 'GRID-A17-F01',
  title: 'Tree data from a nested children source',
  description:
    'Browse a nested chart of accounts as an expandable tree without reshaping it.',
  expectedBehavior:
    'Matching the children field renders the hierarchy. Turning tree data off lists root records only.',
  controls: [
    {
      name: 'childrenField',
      label: 'Children field',
      type: 'select',
      default: 'children',
      options: [
        { label: 'children', value: 'children' },
        { label: 'items', value: 'items' },
        { label: 'subRows', value: 'subRows' },
      ],
    },
    { name: 'treeData', label: 'Tree data', type: 'checkbox', default: true },
    {
      name: 'depth',
      label: 'Dataset depth',
      type: 'number',
      min: 1,
      max: 5,
      default: 3,
    },
  ],
  api: [
    { kind: 'Method', name: 'createTreeData' },
    { kind: 'Property', name: 'childrenField', type: 'string' },
    { kind: 'Property', name: 'treeDataMode', type: "'nested'" },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const depth = Math.min(5, Math.max(1, Number(values.depth) || 3));
    const field = String(values.childrenField);
    const tree = createTreeData<Account>({
      rowData: generate(depth, field),
      treeData: values.treeData === true,
      treeDataMode: 'nested',
      childrenField: field,
      getRowId: (row) => row.id,
    });
    const grid = doc.createElement('div');
    const paint = () => {
      grid.setAttribute('role', tree.getRole());
      grid.setAttribute('aria-label', 'Chart of accounts');
      const header = doc.createElement('div');
      header.setAttribute('role', 'row');
      const head = doc.createElement('div');
      head.setAttribute('role', 'columnheader');
      head.textContent = 'Account';
      header.append(head);
      const rows = tree.getRows().map((row) => {
        const line = doc.createElement('div');
        line.setAttribute('role', 'row');
        if (tree.getRole() === 'treegrid') {
          line.setAttribute('aria-level', String(row.level));
          if (row.hasChildren)
            line.setAttribute('aria-expanded', String(row.expanded));
        }
        const cell = doc.createElement('div');
        cell.setAttribute('role', 'gridcell');
        cell.style.paddingInlineStart = `${(row.level - 1) * 16}px`;
        if (row.hasChildren) {
          const button = doc.createElement('button');
          button.type = 'button';
          button.setAttribute(
            'aria-label',
            `${row.expanded ? 'Collapse' : 'Expand'} ${row.data.name}`,
          );
          button.textContent = row.expanded ? '\u25BE' : '\u25B8';
          button.addEventListener('click', () => tree.toggle(row.id));
          cell.append(button, ' ');
        }
        cell.append(row.data.name);
        line.append(cell);
        return line;
      });
      grid.replaceChildren(header, ...rows);
    };
    tree.onChange(paint);
    paint();
    target.append(grid);
  },
} satisfies Example;
