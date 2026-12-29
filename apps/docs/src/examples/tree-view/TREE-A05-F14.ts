import {
  createCheckExample,
  renderCheckTree,
  choice,
} from '../../lib/tree-view-check-example.js';

export default createCheckExample(
  'TREE-A05-F14',
  'Report every checked node',
  'The value lists parents and descendants.',
  'The output lists the folder and every file in it, in tree order.',
  [
    choice('strategy', 'checkStrategy', 'all', ['all', 'parent', 'child']),
    choice('format', 'Output format', 'keys', ['keys', 'nodes']),
  ],
  async (target, values) => {
    const demo = await renderCheckTree(target, {
      checkStrategy: values.strategy as 'all',
      defaultCheckedKeys: ['Users'],
    });
    demo.addPanel('Output', async () =>
      values.format === 'nodes'
        ? JSON.stringify(await demo.tree.getCheckedNodes())
        : (await demo.tree.getCheckedKeys()).join(', '),
    );
  },
  ' checkboxes check-strategy="all"',
);
