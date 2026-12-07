import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A02-F10',
    title: 'Backgrounds and dividers',
    description:
      'The container can gain a bar or card background and a border.',
    expectedBehavior:
      'The trail container shows the chosen surface and border.',
    controls: [
      {
        name: 'surface',
        label: 'Surface',
        type: 'select',
        default: 'card',
        options: [
          { value: 'none', label: 'none' },
          { value: 'bar', label: 'bar' },
          { value: 'card', label: 'card' },
        ],
      },
      { name: 'bordered', label: 'Border', type: 'checkbox', default: true },
    ],
    api: [
      {
        kind: 'property',
        name: 'surface, bordered',
        description:
          'The container can gain a bar or card background and a border.',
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
    trail.surface = String(values.surface) as 'none';
    trail.bordered = values.bordered === true;
  },
);
