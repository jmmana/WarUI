import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A04-F09',
    title: 'External link indication',
    description:
      'Steps that point to another site show a mark and open safely.',
    expectedBehavior:
      'External steps show a mark and carry noopener and noreferrer.',
    controls: [
      { name: 'icon', label: 'External icon', type: 'checkbox', default: true },
    ],
    api: [
      {
        kind: 'property',
        name: 'externalIcon, isExternal',
        description:
          'Steps that point to another site show a mark and open safely.',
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
    trail.externalIcon = values.icon === true;
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Partner site', href: 'https://example.org/partner' },
      { label: 'Offer' },
    ];
  },
);
