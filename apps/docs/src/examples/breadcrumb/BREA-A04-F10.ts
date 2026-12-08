import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A04-F10',
    title: 'Target and rel control',
    description: 'Each step can set its own target and rel.',
    expectedBehavior: 'The chosen attributes appear on the link.',
    controls: [
      {
        name: 'target',
        label: 'Target',
        type: 'select',
        default: '_blank',
        options: [
          { value: '_self', label: '_self' },
          { value: '_blank', label: '_blank' },
        ],
      },
      { name: 'rel', label: 'Rel', type: 'text', default: 'nofollow' },
    ],
    api: [
      {
        kind: 'property',
        name: 'target, rel',
        description: 'Each step can set its own target and rel.',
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
    trail.items = [
      {
        label: 'Home',
        href: 'https://example.org/home',
        target: String(values.target),
        rel: String(values.rel),
      },
      { label: 'Docs', href: 'https://example.org/docs' },
      { label: 'Page' },
    ];
  },
);
