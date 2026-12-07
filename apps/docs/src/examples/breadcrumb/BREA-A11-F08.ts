import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A11-F08',
    title: 'Layout stability',
    description: 'Reserved height prevents layout shift.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'height',
        label: 'Reserved height',
        type: 'select',
        default: '2rem',
        options: [
          { value: '0', label: '0' },
          { value: '2rem', label: '2rem' },
          { value: '4rem', label: '4rem' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'reserveHeight, layoutShift',
        description: 'Reserved height prevents layout shift.',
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
    trail.reserveHeight = String(values.height);
    void trail.updateComplete.then(() =>
      show(() => `layoutShift=${trail.layoutShift}px`),
    );
    show(() => 'measuring');
  },
);
