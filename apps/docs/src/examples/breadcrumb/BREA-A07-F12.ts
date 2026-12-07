import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A07-F12',
    title: 'Reduced motion and reflow',
    description:
      'Animation stops with reduced motion and steps wrap so everything stays reachable.',
    expectedBehavior:
      'Animation stops and items wrap so everything stays reachable.',
    controls: [
      {
        name: 'zoom',
        label: 'Zoom (%)',
        type: 'number',
        default: 200,
        min: 100,
        max: 400,
      },
      {
        name: 'motion',
        label: 'Motion preference',
        type: 'select',
        default: 'auto',
        options: [
          { value: 'auto', label: 'auto' },
          { value: 'reduced', label: 'reduced' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'motion, respectReducedMotion, wrap',
        description:
          'Animation stops with reduced motion and steps wrap so everything stays reachable.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Shop', href: '#shop' },
      { label: 'Shoes', href: '#shoes' },
      { label: 'Trail shoes', href: '#trail' },
      { label: 'Model X200' },
    ];
    trail.transition = 'slide';
    trail.motion = String(values.motion) as 'auto';
    trail.wrap = true;
    trail.style.display = 'block';
    trail.style.inlineSize = `${Math.round(30000 / Number(values.zoom))}rem`;
    trail.style.maxInlineSize = '100%';
  },
);
