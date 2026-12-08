import type { Example } from '../../lib/examples.js';
import { createTree, mountTreeDemo } from './_demo/tree-demo.js';

const source =
  "import { createTree, mountTreeDemo } from './_demo/tree-demo.js';\n\n    const { kit, demo } = mountTreeDemo(target, { checkboxes: true });\n    let round = 0;\n    demo.button('Refresh all data', () => {\n      round++;\n      kit.setRows(createTree().map((row) => ({ ...row, name: `${row.name} v${round}` })));\n    });\n    demo.button('Remove first team', () => kit.applyTransaction({ remove: ['d0t0'] }));";

export default {
  featureId: 'GRID-A17-F16',
  title: 'Preserve expansion across data updates',
  description:
    'When rowData is replaced or updated through transactions, expansion and open details are kept for rows whose ids still exist. This prevents the tree from collapsing on every live refresh. Optional animation highlights changed rows.',
  expectedBehavior:
    'Replace the data or apply a change: open nodes and selection of rows that still exist are kept.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'getRowId',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'applyTransaction',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'preserveExpansionOnUpdate',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'flashChangedRows',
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
    const { kit, demo } = mountTreeDemo(target, { checkboxes: true });
    let round = 0;
    demo.button('Refresh all data', () => {
      round++;
      kit.setRows(
        createTree().map((row) => ({ ...row, name: `${row.name} v${round}` })),
      );
    });
    demo.button('Remove first team', () =>
      kit.applyTransaction({ remove: ['d0t0'] }),
    );
  },
} satisfies Example;
