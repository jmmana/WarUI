import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A02-F03',
    title: 'Separator after the last item',
    description: 'Add a closing mark after the final step.',
    expectedBehavior:
      'A separator appears after the last step when the switch is on.',
    controls: [
      {
        name: 'trailing',
        label: 'Trailing separator',
        type: 'checkbox',
        default: true,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'trailingSeparator',
        description: 'Add a closing mark after the final step.',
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
    trail.trailingSeparator = values.trailing === true;
  },
);
