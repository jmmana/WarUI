import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A01-F08',
    title: 'URL path',
    description: 'Generate ordered links from the path in an address.',
    expectedBehavior:
      'Editing the address updates each step and ignores query values.',
    controls: [
      {
        name: 'url',
        label: 'Address',
        type: 'text',
        default: '/guides/quick-start?lang=en',
      },
      {
        name: 'map',
        label: 'Map Guides label',
        type: 'checkbox',
        default: true,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'fromUrl, segmentLabels, labelFormatter',
        description: 'Generate ordered links from the path in an address.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Guides' }],
  (trail, values) => {
    trail.fromUrl = String(values.url);
    trail.segmentLabels = values.map ? { guides: 'Documentation' } : {};
  },
);
