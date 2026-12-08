import type { Example } from '../../lib/examples.js';
import { mountTreeDemo } from './_demo/tree-demo.js';

const source =
  "import { mountTreeDemo } from './_demo/tree-demo.js';\n\n    mountTreeDemo(target, { tree: { groupsFirst: true } });";

export default {
  featureId: 'GRID-A17-F08',
  title: 'Hierarchical sorting within siblings',
  description:
    'Sorting reorders rows among their siblings only, so the parent-child structure is preserved. Multi-column sort and custom comparators apply at each level. Optional folder-first ordering keeps parent rows ahead of leaves.',
  expectedBehavior:
    'Click a header to sort: rows only move among their siblings, parents stay ahead of leaves and open nodes stay open.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'sortModel',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: "treeSortMode ('siblings')",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'groupsFirst',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'comparator',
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
    mountTreeDemo(target, { tree: { groupsFirst: true } });
  },
} satisfies Example;
