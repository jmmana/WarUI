import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A09-F01',
    title: 'RTL mirroring of order and separators',
    description:
      'Right-to-left layouts mirror the order and directional separators.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'dir',
        label: 'Direction',
        type: 'select',
        default: 'rtl',
        options: [
          { value: 'ltr', label: 'ltr' },
          { value: 'rtl', label: 'rtl' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'dir, mirrorSeparators',
        description:
          'Right-to-left layouts mirror the order and directional separators.',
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
    trail.separator = '>';
    trail.dir = String(values.dir);
    trail.style.direction = String(values.dir);
    show(
      () =>
        `separator=${trail.shadowRoot?.querySelector('[part=separator]')?.textContent}`,
    );
  },
);
