import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A02-F07',
    title: 'Current item emphasis',
    description: 'Choose how the current step stands out.',
    expectedBehavior: 'The current step changes style with the option.',
    controls: [
      {
        name: 'emphasis',
        label: 'Emphasis',
        type: 'select',
        default: 'bold',
        options: [
          { value: 'bold', label: 'bold' },
          { value: 'underline', label: 'underline' },
          { value: 'highlight', label: 'highlight' },
          { value: 'none', label: 'none' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'currentStyle',
        description: 'Choose how the current step stands out.',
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
    trail.currentStyle = String(values.emphasis) as 'bold';
  },
);
