import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A02-F05',
    title: 'Item truncation',
    description:
      'Long labels are cut at a maximum width and show the full text on hover.',
    expectedBehavior: 'Labels are cut at the limit; hover shows the title.',
    controls: [
      {
        name: 'width',
        label: 'Maximum width (ch)',
        type: 'number',
        default: 12,
        min: 4,
        max: 40,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'itemMaxWidth, currentMaxWidth',
        description:
          'Long labels are cut at a maximum width and show the full text on hover.',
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
    trail.itemMaxWidth = `${Number(values.width)}ch`;
    trail.currentMaxWidth = `${Number(values.width) + 6}ch`;
  },
);
