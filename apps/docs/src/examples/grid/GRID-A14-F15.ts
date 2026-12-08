import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "let role = 'editor';\nconst e = mountEditDemo(target, {\n  store: { isEditable: (row, field) => role === 'admin' || (role === 'editor' && row.active && field !== 'company') },\n  cellClass: (row, field, store) => (store.editable(row.id, field) ? '' : 'is-readonly'),\n});\ne.demo.select('Role', [['viewer', 'Viewer'], ['editor', 'Editor'], ['admin', 'Admin']], (v) => {\n  role = v;\n  e.redraw();\n}, 'editor');";

export default {
  featureId: 'GRID-A14-F15',
  title: 'Per-Cell Read-Only Rules',
  description:
    'Decides whether each cell can be edited using rules at the column level, the row level and the cell level, combined in a documented order. Real apps lock cells based on status, permissions or other values in the row.',
  expectedBehavior:
    'Locked cells cannot be edited by any trigger, and editors rendered in always-on mode become disabled. Optional lock icons and muted styling show which cells are locked. Changing the role re-evaluates editability without reloading the data.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columns[].editable: boolean | (params) => boolean',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'rowEditable(row)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'isCellEditable(params)',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    let role = 'editor';
    const e = mountEditDemo(target, {
      store: {
        isEditable: (row, field) =>
          role === 'admin' ||
          (role === 'editor' && row.active && field !== 'company'),
      },
      cellClass: (row, field, store) =>
        store.editable(row.id, field) ? '' : 'is-readonly',
    });
    e.demo.select(
      'Role',
      [
        ['viewer', 'Viewer'],
        ['editor', 'Editor'],
        ['admin', 'Admin'],
      ],
      (v) => {
        role = v;
        e.redraw();
      },
      'editor',
    );
  },
} satisfies Example;
