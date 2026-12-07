import { createGrid, createTreeData } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { markTreeRow, treeToggle } from './_demo/cells.js';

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
  controls: [],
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

  render(target) {
    const doc = target.ownerDocument;
    type Line = {
      id: string;
      name: string;
      level: number;
      hasChildren: boolean;
      expanded: boolean;
    };
    let depth = 3;
    let field = 'children';
    let treeData = true;
    const build = () =>
      createTreeData<Account>({
        rowData: generate(depth, field),
        treeData,
        treeDataMode: 'nested',
        childrenField: field,
        getRowId: (row) => row.id,
      });
    let tree = build();
    const lines = (): Line[] =>
      tree.getRows().map((row) => ({
        id: row.id,
        name: row.data.name,
        level: row.level,
        hasChildren: row.hasChildren,
        expanded: row.expanded,
      }));
    const view = createGrid<Line>({
      batching: 'sync',
      rows: lines(),
      getRowId: (row) => row.id,
      columns: [{ id: 'name', field: 'name', header: 'Account', width: 320 }],
    });
    const demo = mountGridDemo<Line>(target, {
      grid: view,
      label: 'Chart of accounts',
      selection: 'none',
      editable: [],
      renderCell: (host, line) => {
        const nested = tree.getRole() === 'treegrid';
        markTreeRow(host, {
          'aria-level': nested ? line.level : undefined,
          'aria-expanded':
            nested && line.hasChildren ? line.expanded : undefined,
        });
        host.style.paddingInlineStart = `${(line.level - 1) * 16}px`;
        if (line.hasChildren)
          host.append(
            treeToggle(
              doc,
              `${line.expanded ? 'Collapse' : 'Expand'} ${line.name}`,
              line.expanded,
              () => tree.toggle(line.id),
            ),
            ' ',
          );
        host.append(line.name);
      },
    });
    const paint = () => {
      demo.view.gridElement.setAttribute('role', tree.getRole());
      view.setRows(lines());
    };
    const reload = () => {
      tree = build();
      tree.onChange(paint);
      paint();
    };
    demo.select(
      'Children field',
      [
        ['children', 'children'],
        ['items', 'items'],
        ['subRows', 'subRows'],
      ],
      (value) => {
        field = value;
        reload();
      },
    );
    demo.toggle('Tree data', true, (on) => {
      treeData = on;
      reload();
    });
    demo.input(
      'Dataset depth',
      { type: 'number', min: '1', max: '5', value: '3' },
      (value) => {
        depth = Math.min(5, Math.max(1, Number(value) || 3));
        reload();
      },
    );
    tree.onChange(paint);
    paint();
  },
} satisfies Example;
