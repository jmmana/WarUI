import { createHierarchySelection } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';

const source =
  "const rows = pageRows.slice(0, 24).map((row) => ({ ...row, subject: row.id <= 4 ? `Team ${row.id}` : `· member ${row.id}` }));\nconst tree = createHierarchySelection(rows.map((row) => ({ id: String(row.id), parentId: row.id <= 4 ? null : String((row.id % 4) + 1) })));\nconst marks = { all: '[x]', some: '[-]', none: '[ ]' };\nconst { demo } = mountPageDemo(target, {\n  rows,\n  view: {\n    isRowSelected: (id) => tree.getState(id) === 'all',\n    onRowActivate: (id) => {\n      tree.toggle(id);\n      demo.refresh();\n    },\n    renderCell: (host, row, columnId, value) => {\n      if (columnId !== 'subject') return false;\n      host.textContent = `${marks[tree.getState(String(row.id))]} ${String(value)}`;\n      return true;\n    },\n  },\n});\ndemo.button('Toggle Team 1', () => {\n  tree.toggle('1');\n  demo.refresh();\n});";

export default {
  featureId: 'GRID-A11-F24',
  title: 'Hierarchical selection for grouped and tree rows',
  description:
    'Selecting a group or parent row can cascade to its descendants. Parents show an indeterminate state when only some children are selected. The arrow keys expand and collapse nodes in tree mode. This is needed for folder-like or grouped data sets.',
  expectedBehavior:
    'Selecting a team selects its members; selecting one member makes the team partial.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createHierarchySelection',
      description: 'Parents cascade to leaves and report some when partial.',
    },
    { kind: 'Method', name: 'getState', description: 'all, some or none.' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const rows = pageRows
      .slice(0, 24)
      .map((row) => ({
        ...row,
        subject: row.id <= 4 ? `Team ${row.id}` : `· member ${row.id}`,
      }));
    const tree = createHierarchySelection(
      rows.map((row) => ({
        id: String(row.id),
        parentId: row.id <= 4 ? null : String((row.id % 4) + 1),
      })),
    );
    const marks = { all: '[x]', some: '[-]', none: '[ ]' };
    const { demo } = mountPageDemo(target, {
      rows,
      view: {
        isRowSelected: (id) => tree.getState(id) === 'all',
        onRowActivate: (id) => {
          tree.toggle(id);
          demo.refresh();
        },
        renderCell: (host, row, columnId, value) => {
          if (columnId !== 'subject') return false;
          host.textContent = `${marks[tree.getState(String(row.id))]} ${String(value)}`;
          return true;
        },
      },
    });
    demo.button('Toggle Team 1', () => {
      tree.toggle('1');
      demo.refresh();
    });
  },
} satisfies Example;
