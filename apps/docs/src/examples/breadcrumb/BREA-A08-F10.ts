import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A08-F10',
    title: 'Typography tokens',
    description:
      'Font tokens or inherited fonts control the text of the trail.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'size',
        label: 'Font size (px)',
        type: 'range',
        default: 16,
        min: 10,
        max: 28,
      },
    ],
    api: [
      {
        kind: 'property',
        name: '--war-breadcrumb-font-*, inheritFont',
        description:
          'Font tokens or inherited fonts control the text of the trail.',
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
    trail.tokens = { 'font-size': `${values.size}px` };
    trail.inheritFont = false;
    show(() => `font-size=${trail.getToken('font-size')}`);
  },
);
