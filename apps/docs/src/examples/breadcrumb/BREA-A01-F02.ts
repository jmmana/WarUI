import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A01-F02',
    title: 'Link items',
    description: 'Parent steps use native links.',
    expectedBehavior:
      'Toggle the Guides link to switch between a native anchor and plain text.',
    controls: [
      { name: 'link', label: 'Link Guides', type: 'checkbox', default: true },
    ],
    api: [
      {
        kind: 'property',
        name: 'href, target, rel',
        description: 'Parent steps use native links.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Guides' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home' },
      {
        label: 'Guides',
        ...(values.link
          ? { href: '#guides', target: '_blank', rel: 'noreferrer' }
          : {}),
      },
      { label: 'Installation' },
    ];
  },
);
