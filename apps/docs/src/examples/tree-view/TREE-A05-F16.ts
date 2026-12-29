import {
  createCheckExample,
  renderCheckTree,
  choice,
  createBranch,
} from '../../lib/tree-view-check-example.js';

const PRODUCTS = [
  createBranch('Bikes', [
    { id: 'Road', label: 'Road', type: 'item' },
    createBranch('Kids', [], { label: 'Kids (empty)' }),
  ]),
  createBranch('Parts', [
    { id: 'Wheel', label: 'Wheel', type: 'item' },
    { id: 'Saddle', label: 'Saddle', type: 'item' },
  ]),
];

export default createCheckExample(
  'TREE-A05-F16',
  'Report the leaves only',
  'Folders only group; the value lists the items.',
  'Checking a category lists its products and not the category.',
  [
    choice('strategy', 'checkStrategy', 'child', ['all', 'parent', 'child']),
    choice('leaf', 'leafPredicate', 'no children', [
      'no children',
      'type is item',
    ]),
  ],
  async (target, values) => {
    const demo = await renderCheckTree(target, {
      items: PRODUCTS,
      checkStrategy: values.strategy as 'child',
      leafPredicate:
        values.leaf === 'type is item'
          ? (item) => item.type === 'item'
          : undefined,
    });
    demo.addPanel('Output', async () =>
      (await demo.tree.getCheckedKeys()).join(', '),
    );
    demo.addPanel('pendingKeys', () => demo.tree.pendingKeys.join(', '));
  },
  ' checkboxes check-strategy="child"',
);
