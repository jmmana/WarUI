import type { Example } from '../../lib/examples.js';
import { mountTreeDemo } from './_demo/tree-demo.js';

const source =
  "import { mountTreeDemo } from './_demo/tree-demo.js';\n\n    mountTreeDemo(target);";

export default {
  featureId: 'GRID-A17-F05',
  title: 'Accessible treegrid keyboard navigation and ARIA',
  description:
    'Implements WAI-ARIA treegrid semantics. Rows expose aria-level, aria-expanded, aria-setsize and aria-posinset, and a full keyboard model covers expanding, collapsing and moving to the parent. Screen reader and keyboard-only users can then navigate the hierarchy efficiently.',
  expectedBehavior:
    'Use the arrow keys on the Name column: Right opens or enters a node, Left closes it or moves to its parent.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'treeKeyboardNavigation',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'ariaLabelTreeColumn',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'getRowAriaLabel',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'focusRow',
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
    mountTreeDemo(target);
  },
} satisfies Example;
