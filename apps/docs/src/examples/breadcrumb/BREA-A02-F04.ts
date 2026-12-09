import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A02-F04',
    title: 'Size variants',
    description:
      'Small, medium and large trails scale text, icons and gaps together.',
    expectedBehavior: 'The whole trail scales with the chosen size.',
    controls: [
      {
        name: 'size',
        label: 'Size',
        type: 'select',
        default: 'md',
        options: [
          { value: 'sm', label: 'sm' },
          { value: 'md', label: 'md' },
          { value: 'lg', label: 'lg' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'size',
        description:
          'Small, medium and large trails scale text, icons and gaps together.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', shortLabel: 'Home', href: '#home', icon: '⌂' },
      { label: 'Documentation', shortLabel: 'Docs', href: '#docs' },
      {
        label: 'Getting started with the component library',
        shortLabel: 'Start',
        href: '#start',
      },
    ];
    trail.size = String(values.size) as 'md';
  },
);
