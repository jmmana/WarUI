import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A03-F07',
    title: 'Character budget',
    description:
      'The trail collapses steps until the labels fit the character budget.',
    expectedBehavior: 'More or fewer steps collapse as the budget changes.',
    controls: [
      {
        name: 'budget',
        label: 'Budget (characters)',
        type: 'number',
        default: 40,
        min: 10,
        max: 80,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'characterBudget',
        description:
          'The trail collapses steps until the labels fit the character budget.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Products', href: '#products' },
      { label: 'Outdoor', href: '#outdoor' },
      { label: 'Footwear', href: '#footwear' },
      { label: 'Trail shoes', href: '#trail' },
      { label: 'Waterproof', href: '#water' },
      { label: 'Model X200' },
    ];
    trail.characterBudget = Number(values.budget);
  },
);
