import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A08-F11',
    title: 'Separator and icon tokens',
    description: 'Separator and icon size, colour and spacing are tokens.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'size',
        label: 'Separator size (em)',
        type: 'range',
        default: 1,
        min: 1,
        max: 3,
      },
    ],
    api: [
      {
        kind: 'property',
        name: '--war-breadcrumb-separator-*, --war-breadcrumb-icon-*',
        description: 'Separator and icon size, colour and spacing are tokens.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home', id: 'home' },
      { label: 'Shop', href: '#shop', id: 'shop' },
      { label: 'Shoes' },
    ];
    const out = document.createElement('output');
    out.style.cssText =
      'display:block;font-family:monospace;font-size:0.8em;white-space:pre-wrap';
    queueMicrotask(() => trail.after(out));
    const show = (text: () => string) =>
      void trail.updateComplete.then(() => {
        out.textContent = `Inspector\n${text()}`;
      });
    trail.tokens = {
      'separator-size': `${values.size}em`,
      'icon-size': `${values.size}em`,
    };
    show(() => `separator-size=${trail.getToken('separator-size')}`);
  },
);
