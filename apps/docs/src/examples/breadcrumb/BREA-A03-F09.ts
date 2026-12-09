import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A03-F09',
    title: 'Animated collapse',
    description: 'Steps fade in smoothly or switch instantly.',
    expectedBehavior:
      'Steps animate in with the chosen duration or switch instantly.',
    controls: [
      { name: 'animate', label: 'Animate', type: 'checkbox', default: true },
      {
        name: 'duration',
        label: 'Duration (ms)',
        type: 'number',
        default: 300,
        min: 0,
        max: 1000,
      },
      { name: 'expanded', label: 'Expanded', type: 'checkbox', default: false },
    ],
    api: [
      {
        kind: 'property',
        name: 'animate, animationDuration',
        description: 'Steps fade in smoothly or switch instantly.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Products', href: '#products' },
      { label: 'Outdoor', href: '#outdoor' },
      { label: 'Footwear', href: '#footwear' },
      { label: 'Trail shoes', href: '#trail' },
      { label: 'Waterproof', href: '#water' },
      { label: 'Model X200' },
    ];
    trail.maxItems = 4;
    trail.expanded = values.expanded === true;
    trail.animated = values.animate === true;
    trail.animationDuration = Number(values.duration);
  },
);
