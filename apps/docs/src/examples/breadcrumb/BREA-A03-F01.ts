import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A03-F01',
    title: 'Ellipsis collapse',
    description:
      'When the trail is longer than the limit, the middle steps collapse into an ellipsis.',
    expectedBehavior:
      'The middle steps collapse into an ellipsis when the limit is exceeded.',
    controls: [
      {
        name: 'levels',
        label: 'Levels',
        type: 'number',
        default: 7,
        min: 2,
        max: 7,
      },
      {
        name: 'max',
        label: 'Max items',
        type: 'number',
        default: 4,
        min: 0,
        max: 7,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'maxItems, collapse',
        description:
          'When the trail is longer than the limit, the middle steps collapse into an ellipsis.',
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
    trail.items = trail.items.slice(0, Number(values.levels));
    trail.maxItems = Number(values.max);
  },
);
