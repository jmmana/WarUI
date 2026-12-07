import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A03-F02',
    title: 'Items kept before and after',
    description: 'Choose how many steps stay visible at the start and the end.',
    expectedBehavior: 'The visible head and tail follow the counters.',
    controls: [
      {
        name: 'before',
        label: 'Before',
        type: 'number',
        default: 1,
        min: 0,
        max: 3,
      },
      {
        name: 'after',
        label: 'After',
        type: 'number',
        default: 1,
        min: 1,
        max: 3,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'itemsBeforeCollapse, itemsAfterCollapse',
        description:
          'Choose how many steps stay visible at the start and the end.',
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
    trail.maxItems = 5;
    trail.itemsBeforeCollapse = Number(values.before);
    trail.itemsAfterCollapse = Number(values.after);
  },
);
