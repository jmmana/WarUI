import type { Example } from '../../lib/examples.js';
import { pageRows } from './_demo/page-demo.js';
import { mountSelectDemo } from './_demo/select-demo.js';

const source =
  "let policy: 'preserve' | 'drop-hidden' = 'preserve';\nconst { grid, selection, ids, demo } = mountSelectDemo(target);\ndemo.select('Hidden rows', [['preserve', 'Keep selected'], ['drop-hidden', 'Deselect']], (value) => (policy = value as 'preserve'));\ndemo.button('Select 1 to 4', () => selection.set(['1', '2', '3', '4']));\ndemo.button('Only Ana', () => {\n  grid.setRows(pageRows.filter((row) => row.owner === 'Ana'));\n  selection.reconcile(ids(), policy);\n});\ndemo.button('Show all', () => grid.setRows(pageRows));";

export default {
  featureId: 'GRID-A11-F20',
  title: 'Selection preserved across filtering and sorting',
  description:
    'Selected rows stay selected when they are hidden by a filter or reordered by a sort. A policy decides whether hidden selected rows still count for bulk actions. The UI tells the user when some selected rows are hidden, so they are not surprised by actions on rows they cannot see.',
  expectedBehavior:
    'Filtering keeps or drops the hidden selection according to the policy; sorting never loses it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'reconcile',
      description: 'preserve keeps hidden rows selected',
    },
    { kind: 'Option', name: 'drop-hidden removes them.', description: '' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    let policy: 'preserve' | 'drop-hidden' = 'preserve';
    const { grid, selection, ids, demo } = mountSelectDemo(target);
    demo.select(
      'Hidden rows',
      [
        ['preserve', 'Keep selected'],
        ['drop-hidden', 'Deselect'],
      ],
      (value) => (policy = value as 'preserve'),
    );
    demo.button('Select 1 to 4', () => selection.set(['1', '2', '3', '4']));
    demo.button('Only Ana', () => {
      grid.setRows(pageRows.filter((row) => row.owner === 'Ana'));
      selection.reconcile(ids(), policy);
    });
    demo.button('Show all', () => grid.setRows(pageRows));
  },
} satisfies Example;
