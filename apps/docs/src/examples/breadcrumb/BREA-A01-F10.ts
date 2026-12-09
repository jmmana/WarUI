import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A01-F10',
    title: 'Badges and counts',
    description: 'Attach a styled count to an item.',
    expectedBehavior:
      'Change the count and hide zero to remove the badge when empty.',
    controls: [
      {
        name: 'count',
        label: 'Count',
        type: 'number',
        default: 3,
        min: 0,
        max: 99,
      },
      { name: 'hide', label: 'Hide zero', type: 'checkbox', default: true },
      {
        name: 'color',
        label: 'Badge variant',
        type: 'select',
        default: 'info',
        options: ['info', 'warning'].map((value) => ({ value, label: value })),
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'badge, badgeColor, hideZeroBadge',
        description: 'Attach a styled count to an item.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Guides' }],
  (trail, values) => {
    trail.items = [
      {
        label: 'Inbox',
        badge: Number(values.count),
        badgeColor: values.color === 'warning' ? 'warning' : 'info',
        hideZeroBadge: values.hide === true,
      },
    ];
  },
);
