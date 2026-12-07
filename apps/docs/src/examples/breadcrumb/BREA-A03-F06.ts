import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A03-F06',
    title: 'Priority-based collapsing',
    description:
      'Steps with the lowest priority collapse first; pinned steps stay.',
    expectedBehavior:
      'Steps collapse in priority order and the pinned one stays visible.',
    controls: [
      {
        name: 'priority',
        label: 'Priority of Outdoor',
        type: 'number',
        default: 0,
        min: 0,
        max: 9,
      },
      {
        name: 'pinned',
        label: 'Pin Footwear',
        type: 'checkbox',
        default: false,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'priority, pinned',
        description:
          'Steps with the lowest priority collapse first; pinned steps stay.',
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
    trail.items = trail.items.map((item) =>
      item.label === 'Outdoor'
        ? { ...item, priority: Number(values.priority) }
        : item.label === 'Footwear'
          ? { ...item, pinned: values.pinned === true }
          : item,
    );
    trail.maxItems = 5;
  },
);
