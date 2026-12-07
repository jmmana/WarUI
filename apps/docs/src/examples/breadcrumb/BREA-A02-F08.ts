import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A02-F08',
    title: 'Spacing and density',
    description: 'Control the space between steps.',
    expectedBehavior: 'Spacing changes without reflowing the structure.',
    controls: [
      { name: 'gap', label: 'Gap', type: 'text', default: '0.5rem' },
      {
        name: 'density',
        label: 'Density',
        type: 'select',
        default: 'normal',
        options: [
          { value: 'compact', label: 'compact' },
          { value: 'normal', label: 'normal' },
          { value: 'spacious', label: 'spacious' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'gap, density',
        description: 'Control the space between steps.',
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
    trail.gap = String(values.gap);
    trail.density = String(values.density) as 'normal';
  },
);
