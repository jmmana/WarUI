import {
  createCheckExample,
  renderCheckTree,
  choice,
  createBranch,
} from '../../lib/tree-view-check-example.js';

const PLAN = [
  createBranch('Features', [
    { id: 'Core', label: 'Core', checkDisabled: true, checked: true },
    {
      id: 'Legacy export',
      label: 'Legacy export',
      checkDisabled: true,
      checkDisabledReason: 'Not available in this plan.',
    },
    'Reports',
    'Alerts',
  ]),
];

export default createCheckExample(
  'TREE-A05-F12',
  'Locked check boxes',
  'A box can be locked, checked or not, while the node stays usable.',
  'Checking the folder checks the free files only. With ignore it turns checked; with count it stays mixed.',
  [
    choice('locked', 'lockedStateAffectsParent', 'count', ['count', 'ignore']),
    choice('cascade', 'checkMode', 'cascade', [
      'cascade',
      'down',
      'independent',
    ]),
  ],
  async (target, values) => {
    await renderCheckTree(target, {
      items: PLAN,
      lockedStateAffectsParent: values.locked as 'count',
      checkMode: values.cascade as 'cascade',
    });
  },
  ' checkboxes',
);
