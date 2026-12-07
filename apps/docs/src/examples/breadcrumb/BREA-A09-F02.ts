import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A09-F02',
    title: 'Mirrored menus and key directions',
    description: 'Arrow keys follow the logical or the physical direction.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'mode',
        label: 'Key direction',
        type: 'select',
        default: 'logical',
        options: [
          { value: 'logical', label: 'logical' },
          { value: 'physical', label: 'physical' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'menuPlacement, keyDirection',
        description: 'Arrow keys follow the logical or the physical direction.',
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
    trail.dir = 'rtl';
    trail.style.direction = 'rtl';
    trail.keyDirection = String(values.mode) as 'logical';
    show(
      () =>
        `keyDirection=${trail.keyDirection} menuPlacement=${trail.menuPlacement}`,
    );
  },
);
