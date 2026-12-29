import {
  createCheckExample,
  renderCheckTree,
  check,
  choice,
} from '../../lib/tree-view-check-example.js';

export default createCheckExample(
  'TREE-A05-F06',
  'Mixed parents',
  'A parent with part of its children checked is mixed; the state is derived.',
  'Check the other files and the folder turns checked; clear them all and it clears.',
  [
    check('panel', 'Show indeterminateKeys', true),
    choice('icon', 'Indeterminate icon', 'dash', ['dash', 'filled square']),
  ],
  async (target, values) => {
    const demo = await renderCheckTree(target, {
      defaultCheckedKeys: ['View users'],
    });
    if (values.icon === 'filled square')
      demo.tree.style.setProperty('--war-tree-view-mixed-mark', "'■'");
    if (values.panel === true)
      demo.addPanel('indeterminateKeys', async () =>
        (await demo.tree.getIndeterminateKeys()).join(', '),
      );
  },
  ' checkboxes',
);
