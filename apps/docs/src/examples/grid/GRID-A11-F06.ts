import type { Example } from '../../lib/examples.js';
import { pageRows } from './_demo/page-demo.js';
import { mountSelectDemo } from './_demo/select-demo.js';

const source =
  "const locked = (id: string) => (pageRows[Number(id) - 1]?.amount ?? 0) > 700;\nconst { selection, ids, demo } = mountSelectDemo(target, {\n  selection: { isRowSelectable: (id) => !locked(id) },\n  view: { rowClass: (row) => (row.amount > 700 ? 'row-halted' : undefined) },\n});\ndemo.button('Select all', () => selection.toggleScope(ids()));";

export default {
  featureId: 'GRID-A11-F06',
  title: 'Disabled and non-selectable rows',
  description:
    'A predicate marks individual rows as non-selectable, for example locked or archived records. These rows are skipped by click, range, select-all and API selection, and are visually indicated. Optionally, they can stay focusable for reading.',
  expectedBehavior:
    'Locked rows (amount above 700) look disabled and are skipped by clicks and Select all.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'isRowSelectable',
      description: 'Rows that return false can never be selected.',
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
    const locked = (id: string) =>
      (pageRows[Number(id) - 1]?.amount ?? 0) > 700;
    const { selection, ids, demo } = mountSelectDemo(target, {
      selection: { isRowSelectable: (id) => !locked(id) },
      view: {
        rowClass: (row) => (row.amount > 700 ? 'row-halted' : undefined),
      },
    });
    demo.button('Select all', () => selection.toggleScope(ids()));
  },
} satisfies Example;
