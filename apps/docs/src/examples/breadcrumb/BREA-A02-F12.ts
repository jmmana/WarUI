import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A02-F12',
    title: 'Compact label modes',
    description: 'Show full labels, short labels or only icons.',
    expectedBehavior: 'Labels change to short text or icons with the mode.',
    controls: [
      {
        name: 'mode',
        label: 'Label mode',
        type: 'select',
        default: 'short',
        options: [
          { value: 'full', label: 'full' },
          { value: 'short', label: 'short' },
          { value: 'icon', label: 'icon' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'labelMode, shortLabel',
        description: 'Show full labels, short labels or only icons.',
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
    trail.labelMode = String(values.mode) as 'full';
  },
);
