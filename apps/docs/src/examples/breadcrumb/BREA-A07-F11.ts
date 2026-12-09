import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A07-F11',
    title: 'High contrast and forced colours',
    description:
      'Links are underlined and the current step is distinct in system colours.',
    expectedBehavior:
      'Links are underlined and the current item is distinct in system colours.',
    controls: [
      {
        name: 'mode',
        label: 'Mode',
        type: 'select',
        default: 'more',
        options: [
          { value: 'auto', label: 'auto' },
          { value: 'more', label: 'more' },
          { value: 'forced', label: 'forced' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'contrastMode, forcedColors',
        description:
          'Links are underlined and the current step is distinct in system colours.',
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
    trail.contrastMode = values.mode === 'more' ? 'more' : 'auto';
    trail.forcedColors = values.mode === 'forced';
  },
);
