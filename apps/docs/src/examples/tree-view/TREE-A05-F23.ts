import {
  createCheckExample,
  renderCheckTree,
  check,
  choice,
} from '../../lib/tree-view-check-example.js';

export default createCheckExample(
  'TREE-A05-F23',
  'Checking branches not loaded yet',
  'A checked folder passes its check to the files that arrive.',
  'Check a folder, then open it: its files arrive checked. A failed load keeps the check and offers Retry.',
  [
    { name: 'delay', label: 'Load delay (ms)', type: 'number', default: 800 },
    check('fail', 'Fail next load'),
    choice('strategy', 'checkStrategy', 'all', ['all', 'parent', 'child']),
  ],
  async (target, values) => {
    let hasFailed = false;
    const demo = await renderCheckTree(target, {
      items: ['Photos', 'Videos'].map((id) => ({
        id,
        label: id,
        hasChildren: true,
      })),
      defaultExpandDepth: 0,
      checkStrategy: values.strategy as 'all',
      loadChildren: async (item) => {
        await new Promise((done) => setTimeout(done, Number(values.delay)));
        if (values.fail === true && !hasFailed) {
          hasFailed = true;
          throw new Error('offline');
        }
        return [1, 2].map((n) => ({
          id: `${String(item.id)} ${n}`,
          label: `${String(item.label)} ${n}`,
        }));
      },
    });
    demo.addPanel('pendingKeys', () => demo.tree.pendingKeys.join(', '));
  },
  ' checkboxes',
);
