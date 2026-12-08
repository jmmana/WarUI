import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A06-F03',
    title: 'Trail types',
    description:
      'Location, history and attribute trails follow different rules.',
    expectedBehavior: 'The trail items follow the rules of the selected type.',
    controls: [
      {
        name: 'type',
        label: 'Trail type',
        type: 'select',
        default: 'location',
        options: [
          { value: 'location', label: 'location' },
          { value: 'history', label: 'history' },
          { value: 'attribute', label: 'attribute' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'trailType',
        description:
          'Location, history and attribute trails follow different rules.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Shop', href: '#shop' },
      { label: 'Shoes', href: '#shoes' },
    ];
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Shoes', href: '#shoes', key: 'Category' } as never,
      { label: 'Red', key: 'Colour' } as never,
    ];
    trail.trailType = String(values.type) as 'location';
    trail.interceptLinks = true;
    if (values.type === 'history') {
      trail.visit({ label: 'Pricing', href: '#pricing' });
      trail.visit({ label: 'Docs', href: '#docs' });
    }
  },
);
