import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A06-F08',
    title: 'Change transitions',
    description: 'Steps enter with a chosen effect when the trail changes.',
    expectedBehavior: 'Items enter with the chosen effect and duration.',
    controls: [
      {
        name: 'style',
        label: 'Style',
        type: 'select',
        default: 'fade',
        options: [
          { value: 'none', label: 'none' },
          { value: 'fade', label: 'fade' },
          { value: 'slide', label: 'slide' },
          { value: 'scale', label: 'scale' },
        ],
      },
      {
        name: 'duration',
        label: 'Duration (ms)',
        type: 'number',
        default: 300,
        min: 0,
        max: 1000,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'transition, transitionDuration',
        description: 'Steps enter with a chosen effect when the trail changes.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Shop', href: '#shop' },
      { label: 'Shoes', href: '#shoes' },
    ];
    trail.transition = String(values.style) as 'fade';
    trail.transitionDuration = Number(values.duration);
    queueMicrotask(() => {
      const add = document.createElement('button');
      add.type = 'button';
      add.textContent = 'Change trail';
      add.addEventListener('click', () => {
        trail.items = [
          ...trail.items.slice(0, 2),
          { label: `Page ${Math.ceil(Math.random() * 99)}` },
        ];
      });
      trail.before(add);
    });
  },
);
