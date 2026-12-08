import type { Example } from '../../lib/examples.js';
import { mountTreeDemo } from './_demo/tree-demo.js';

const source =
  "import { mountTreeDemo } from './_demo/tree-demo.js';\n\n    const { kit, demo } = mountTreeDemo(target, { checkboxes: true, tree: { defaultExpandedLevel: 3 } });\n    const out = demo.output('Selected', '0 rows, 0 people');\n    kit.on('selectionChanged', () => {\n      out.value = `${kit.getSelectedRows().length} rows, ${kit.getSelectedLeafRows().length} people`;\n    });\n    demo.button('Select all', () => kit.selectAll());\n    demo.button('Clear selection', () => kit.clearSelection());";

export default {
  featureId: 'GRID-A17-F10',
  title: 'Cascading selection with indeterminate state',
  description:
    'Checkbox selection in tree mode can cascade from parents to descendants, with parents showing an indeterminate state when only some children are selected. Independent and leaf-only modes are also supported. This matches common hierarchical picker expectations.',
  expectedBehavior:
    'Checking a parent checks everything below it, and parents show a mixed state when only some are checked.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'rowSelection',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: "treeSelectionMode ('cascade' | 'independent' | 'leavesOnly')",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'getSelectedRows',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'getSelectedLeafRows',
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
    const { kit, demo } = mountTreeDemo(target, {
      checkboxes: true,
      tree: { defaultExpandedLevel: 3 },
    });
    const out = demo.output('Selected', '0 rows, 0 people');
    kit.on('selectionChanged', () => {
      out.value = `${kit.getSelectedRows().length} rows, ${kit.getSelectedLeafRows().length} people`;
    });
    demo.button('Select all', () => kit.selectAll());
    demo.button('Clear selection', () => kit.clearSelection());
  },
} satisfies Example;
