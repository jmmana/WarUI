import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A01-F06',
    title: 'Item tooltips',
    description: 'Show the full label of a shortened step.',
    expectedBehavior:
      'Hover or focus the shortened step to reveal the full label.',
    controls: [
      {
        name: 'delay',
        label: 'Hover delay',
        type: 'number',
        default: 400,
        min: 0,
        max: 2000,
      },
      {
        name: 'tip',
        label: 'Full label',
        type: 'text',
        default: 'Installation and configuration guide',
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'title, tooltip, tooltipDelay',
        description: 'Show the full label of a shortened step.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Guides' }],
  (trail, values) => {
    trail.tooltipDelay = Number(values.delay);
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: String(values.tip), truncate: true },
    ];
  },
);
