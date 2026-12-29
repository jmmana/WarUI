import {
  createCheckExample,
  renderCheckTree,
  check,
  choice,
} from '../../lib/tree-view-check-example.js';

export default createCheckExample(
  'TREE-A05-F15',
  'Report the highest nodes',
  'A fully checked folder stands for everything in it.',
  'The output is the folder plus the stray file. Clear one file inside and its siblings are listed instead.',
  [
    choice('strategy', 'checkStrategy', 'parent', ['all', 'parent', 'child']),
    check('size', 'Payload size', true),
  ],
  async (target, values) => {
    const demo = await renderCheckTree(target, {
      checkStrategy: values.strategy as 'parent',
      defaultCheckedKeys: ['Users', 'Billing'],
    });
    demo.addPanel('Output', async () => {
      const keys = await demo.tree.getCheckedKeys();
      const size = values.size === true ? ` (${keys.length} keys)` : '';
      return keys.join(', ') + size;
    });
  },
  ' checkboxes check-strategy="parent"',
);
