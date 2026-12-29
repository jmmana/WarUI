import {
  createCheckExample,
  renderCheckTree,
  check,
  choice,
  createBranch,
} from '../../lib/tree-view-check-example.js';

const ITEMS = [
  createBranch('Projects', [
    'Website',
    { id: 'Old intranet', label: 'Old intranet', disabled: true },
    createBranch('Archived', ['Pilot'], { disabled: true }),
    { id: 'Contract', label: 'Contract', disabled: true, checked: true },
  ]),
];

export default createCheckExample(
  'TREE-A05-F11',
  'Disabled nodes',
  'Disabled nodes and what is under them cannot be checked, selected or opened.',
  'Checking the folder skips the disabled nodes; the checked disabled file stays checked.',
  [
    choice('rule', 'isNodeDisabled', 'none', [
      'none',
      'Website',
      'even letters',
    ]),
    check('focusable', 'Focusable when disabled', true),
  ],
  async (target, values) => {
    await renderCheckTree(target, {
      items: ITEMS,
      focusableWhenDisabled: values.focusable === true,
      isNodeDisabled: (item) =>
        values.rule === 'even letters'
          ? String(item.label).length % 2 === 0
          : item.id === values.rule,
    });
  },
  ' checkboxes',
);
