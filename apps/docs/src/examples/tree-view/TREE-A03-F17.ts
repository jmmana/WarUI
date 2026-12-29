import { check, choice } from '../../lib/element-example.js';
import { createExpandExample } from '../../lib/tree-view-expand-example.js';

export default createExpandExample({
  featureId: 'TREE-A03-F17',
  title: 'Follow the selection',
  description: 'A list outside the tree selects; the tree opens the path.',
  expectedBehavior:
    'The path to the chosen file opens; the previous one closes unless opened by hand.',
  script:
    "tree.autoExpandOnSelect = 'ancestors';\n  tree.selectedKeys = ['invoice'];",
  controls: [
    choice('mode', 'autoExpandOnSelect', 'ancestors', [
      'none',
      'ancestors',
      'ancestorsAndSelf',
    ]),
    check('multiple', 'Multiple selection'),
    check('collapse', 'Collapse previous path', true),
  ],
  properties: (values) => ({
    autoExpandOnSelect: values.mode as
      'none' | 'ancestors' | 'ancestorsAndSelf',
    collapsePreviousOnSelect: values.collapse === true,
    selectionMode: values.multiple ? 'multiple' : 'single',
    selectedKeys: [],
  }),
  actions: ({ multiple }) =>
    Object.fromEntries(
      ['invoice', 'start', 'main'].map((key) => [
        `Select ${key}`,
        (tree) => {
          tree.selectedKeys = multiple
            ? [...(tree.selectedKeys ?? []), key]
            : [key];
        },
      ]),
    ),
  setup: (tree) => {
    tree.addEventListener('war-selection-change', (event) => {
      tree.selectedKeys = (event as CustomEvent).detail.selectedKeys;
    });
  },
});
