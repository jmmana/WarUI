import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A02-F06',
    title: 'Visual variants',
    description: 'Plain, pill, outline and arrow styles share one structure.',
    expectedBehavior: 'The trail changes style without changing structure.',
    controls: [
      {
        name: 'variant',
        label: 'Variant',
        type: 'select',
        default: 'pill',
        options: [
          { value: 'plain', label: 'plain' },
          { value: 'pill', label: 'pill' },
          { value: 'outline', label: 'outline' },
          { value: 'arrow', label: 'arrow' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'variant',
        description:
          'Plain, pill, outline and arrow styles share one structure.',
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
    trail.variant = String(values.variant) as 'plain';
  },
);
