import {
  createCheckExample,
  renderCheckTree,
  choice,
  createBranch,
} from '../../lib/tree-view-check-example.js';

const SETTINGS = [
  createBranch(
    'General',
    [
      createBranch('Advanced', ['Proxy', 'Cache'], { kind: 'heading' }),
      'Theme',
    ],
    { kind: 'heading' },
  ),
  createBranch(
    'Privacy',
    ['Cookies', { id: 'About cookies', label: 'About cookies', icon: 'i' }],
    { kind: 'heading' },
  ),
];

export default createCheckExample(
  'TREE-A05-F13',
  'Nodes without a box',
  'Headings and notes can have no check box.',
  'Headings keep their alignment, are never checked and have no aria-checked.',
  [
    choice('hide', 'Hide checkbox for', 'headings', [
      'none',
      'headings',
      'info leaves',
    ]),
  ],
  async (target, values) => {
    await renderCheckTree(target, {
      items: SETTINGS,
      isNodeCheckable:
        values.hide === 'none'
          ? undefined
          : (item) =>
              values.hide === 'headings'
                ? item.kind !== 'heading'
                : item.icon !== 'i',
    });
  },
  ' checkboxes',
);
