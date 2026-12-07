import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A02-F01',
    title: 'Default separator',
    description: 'Pick the glyph that divides the steps.',
    expectedBehavior: 'Every divider between steps shows the chosen glyph.',
    controls: [
      {
        name: 'separator',
        label: 'Separator',
        type: 'select',
        default: '/',
        options: [
          { value: '/', label: '/' },
          { value: '>', label: '>' },
          { value: '|', label: '|' },
          { value: '·', label: '·' },
          { value: '»', label: '»' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'separator, trailingSeparator',
        description: 'Pick the glyph that divides the steps.',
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
    trail.separator = String(values.separator);
  },
);
