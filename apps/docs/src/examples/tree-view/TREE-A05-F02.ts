import {
  createCheckExample,
  renderCheckTree,
  check,
  choice,
} from '../../lib/tree-view-check-example.js';

export default createCheckExample(
  'TREE-A05-F02',
  'Checks apart from selection',
  'A click on a label selects; a click on a box checks.',
  'The Selected panel and the Checked panel change separately, each with its own event.',
  [
    choice('selectionMode', 'selectionMode', 'single', [
      'none',
      'single',
      'multiple',
    ]),
    check('checkable', 'checkable', true),
  ],
  async (target, values) => {
    const demo = await renderCheckTree(target, {
      checkboxes: values.checkable === true,
      selectionMode: values.selectionMode as 'single',
    });
    demo.addPanel('Selected', () => demo.tree.getSelectedKeys().join(', '));
    demo.addPanel('Checked', async () =>
      (await demo.tree.getCheckedKeys()).join(', '),
    );
  },
  ' checkboxes selection-mode="single"',
);
