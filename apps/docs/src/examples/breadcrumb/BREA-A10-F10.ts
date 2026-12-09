import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A10-F10',
    title: 'Templates and slots in each framework',
    description: 'A slotted separator replaces the default.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      { name: 'slot', label: 'Use slot', type: 'checkbox', default: true },
    ],
    api: [
      {
        kind: 'property',
        name: 'slot, itemTemplate, separatorTemplate',
        description: 'A slotted separator replaces the default.',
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
    if (values.slot !== false)
      trail.innerHTML = '<span slot="separator">\u2022</span>';
    show(
      () =>
        `separator=${trail.shadowRoot?.querySelector('[part=separator]')?.textContent}`,
    );
  },
);
