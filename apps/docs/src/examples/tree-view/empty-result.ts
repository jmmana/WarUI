import type { Example } from '../../lib/examples.js';
import { demoOptions, renderTreeDemo, treeSources } from '../../lib/tree-demo.js';

const example: Example = {
  featureId: 'TREE-A02-F04',
  title: 'TreeView empty result handling',
  description:
    'A lazy node that loads zero children either becomes a leaf or stays expanded with a non-focusable empty row. A loader that resolves with null or undefined is treated exactly like an empty array: it is an empty result, not an error.',
  expectedBehavior:
    "Expand 'Empty folder', 'Null folder' or 'Archive' then '2023'. In 'become-leaf' mode the expander disappears after the load and aria-expanded is removed. In 'show-empty-row' mode the node stays expanded with a row showing emptyText; that row is not a treeitem, is not counted in aria-setsize, cannot be selected, and its text is linked to the node with aria-describedby and announced in the status region. childrenLoaded fires with count 0 in both modes.",
  status: 'experimental',
  api: [
    {
      kind: 'option',
      name: 'emptyChildrenBehavior',
      type: "'become-leaf' | 'show-empty-row'",
      description: "What a node does after an empty load. Default 'become-leaf'.",
    },
    {
      kind: 'option',
      name: 'emptyText',
      type: 'string',
      description: 'Text of the empty row in show-empty-row mode.',
    },
    {
      kind: 'event',
      name: 'childrenLoaded',
      type: '{ node, count }',
      description:
        'Fires after a lazy load succeeds. count is 0 for an empty result. The demo dispatches it as war-children-loaded.',
    },
  ],
  controls: [
    {
      name: 'emptyChildrenBehavior',
      label: 'emptyChildrenBehavior',
      type: 'select',
      default: 'become-leaf',
      options: [
        { value: 'become-leaf', label: 'become-leaf' },
        { value: 'show-empty-row', label: 'show-empty-row' },
      ],
    },
    {
      name: 'emptyText',
      label: 'emptyText',
      type: 'text',
      default: 'This folder is empty',
    },
  ],
  sources: treeSources(`import { TreeModel } from '@warlockcode/warui-core';

const tree = new TreeModel(roots, {
  children: () => undefined,
  label: 'name',
  hasLazyChildren: (item) => item.folder === true,
  // null, undefined and [] are all an empty result, not an error.
  loadChildren: (item, signal) => fetchFolder(item, signal),
  emptyChildrenBehavior: 'show-empty-row', // or 'become-leaf'
  emptyText: 'This folder is empty',
  onChildrenLoaded: ({ node, count }) => console.log(node.label, count),
});

tree.expand('1');
const row = tree.rows().find((r) => r.node.id === '1');
// row.hasChildren, row.expanded and row.showEmptyRow drive aria-expanded and the empty row.`),
  render(target, values) {
    renderTreeDemo(target, demoOptions(values));
  },
};

export default example;
