import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A08-F07',
    title: 'Brand theme from a seed colour',
    description:
      'One seed colour derives the link, current and separator tokens.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'seed',
        label: 'Seed',
        type: 'select',
        default: 'var(--war-color-info)',
        options: [
          { value: 'var(--war-color-info)', label: 'var(--war-color-info)' },
          {
            value: 'var(--war-color-success)',
            label: 'var(--war-color-success)',
          },
          {
            value: 'var(--war-color-warning)',
            label: 'var(--war-color-warning)',
          },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'brandColor, generateTheme()',
        description:
          'One seed colour derives the link, current and separator tokens.',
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
    trail.brandColor = String(values.seed);
    show(() => `link=${trail.getToken('link-color')}`);
  },
);
