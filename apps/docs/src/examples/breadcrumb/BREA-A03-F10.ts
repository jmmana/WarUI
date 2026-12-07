import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A03-F10',
    title: 'Hidden items preview',
    description: 'Hovering or focusing the ellipsis shows the hidden labels.',
    expectedBehavior: 'The hidden labels appear after the delay.',
    controls: [
      { name: 'preview', label: 'Preview', type: 'checkbox', default: true },
      {
        name: 'delay',
        label: 'Delay (ms)',
        type: 'number',
        default: 200,
        min: 0,
        max: 1000,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'previewHidden, previewDelay',
        description:
          'Hovering or focusing the ellipsis shows the hidden labels.',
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
    trail.maxItems = 4;
    trail.previewHidden = values.preview === true;
    trail.previewDelay = Number(values.delay);
  },
);
