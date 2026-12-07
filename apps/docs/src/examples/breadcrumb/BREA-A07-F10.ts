import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A07-F10',
    title: 'Visible focus and target size',
    description:
      'The focus ring stays visible on any background and targets keep a minimum size.',
    expectedBehavior:
      'The ring stays visible and targets meet the minimum size.',
    controls: [
      {
        name: 'background',
        label: 'Background',
        type: 'select',
        default: 'canvas',
        options: [
          { value: 'canvas', label: 'canvas' },
          { value: 'dark', label: 'dark' },
          { value: 'busy', label: 'busy' },
        ],
      },
      {
        name: 'size',
        label: 'Target size (px)',
        type: 'number',
        default: 24,
        min: 0,
        max: 48,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'focusRing, --war-breadcrumb-target-size',
        description:
          'The focus ring stays visible on any background and targets keep a minimum size.',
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
    trail.focusRing = 'strong';
    trail.style.setProperty(
      '--war-breadcrumb-target-size',
      `${Number(values.size)}px`,
    );
    trail.style.padding = '0.75rem';
    trail.style.background =
      values.background === 'dark'
        ? 'color-mix(in srgb, CanvasText 85%, Canvas)'
        : values.background === 'busy'
          ? 'repeating-linear-gradient(45deg, color-mix(in srgb, CanvasText 20%, Canvas) 0 8px, Canvas 8px 16px)'
          : 'Canvas';
    trail.style.color = values.background === 'dark' ? 'Canvas' : 'CanvasText';
  },
);
