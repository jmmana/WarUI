import {
  createCheckExample,
  renderCheckTree,
  check,
  choice,
} from '../../lib/tree-view-check-example.js';

export default createCheckExample(
  'TREE-A05-F01',
  'Checkbox mode',
  'One option adds a check box to every node.',
  'Click a box: the log names the node and lists every checked key. Turning the boxes off and on keeps the checks.',
  [
    check('checkable', 'checkable', true),
    choice('preset', 'defaultCheckedKeys', 'none', [
      'none',
      'two leaves',
      'one branch',
    ]),
  ],
  async (target, values) => {
    const presets: Record<string, string[]> = {
      'two leaves': ['View users', 'Billing'],
      'one branch': ['Reports'],
    };
    const demo = await renderCheckTree(target, {
      checkboxes: values.checkable === true,
      defaultCheckedKeys: presets[String(values.preset)] ?? [],
    });
    demo.addButton('checkable on/off', () => {
      demo.tree.checkboxes = !demo.tree.checkboxes;
    });
  },
  ' checkboxes',
);
