import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A04-F04',
    title: 'Automatic current page detection',
    description: 'The step matching the address is marked as current.',
    expectedBehavior: 'The matching step is marked as the address changes.',
    controls: [
      { name: 'address', label: 'Address', type: 'text', default: '#footwear' },
      {
        name: 'mode',
        label: 'Match mode',
        type: 'select',
        default: 'exact',
        options: [
          { value: 'exact', label: 'exact' },
          { value: 'prefix', label: 'prefix' },
          { value: 'path', label: 'path' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'autoCurrent, matchMode, address',
        description: 'The step matching the address is marked as current.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Products', href: '#products' },
      { label: 'Footwear', href: '#footwear' },
      { label: 'Trail shoes' },
    ];
    trail.autoCurrent = true;
    trail.address = String(values.address);
    trail.matchMode = String(values.mode) as 'exact';
  },
);
