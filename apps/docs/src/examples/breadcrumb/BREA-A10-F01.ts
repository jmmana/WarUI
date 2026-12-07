import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A10-F01',
    title: 'Plain JavaScript usage',
    description:
      'A standard custom element with properties, attributes and DOM events.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'attr',
        label: 'Set by attribute',
        type: 'checkbox',
        default: false,
      },
    ],
    api: [
      {
        kind: 'property',
        name: '<war-breadcrumb>, addEventListener',
        description:
          'A standard custom element with properties, attributes and DOM events.',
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
    if (values.attr) trail.setAttribute('label', 'Plain trail');
    trail.addEventListener('war-breadcrumb-expand-change', () =>
      show(() => 'event received'),
    );
    show(() => `tag=${trail.localName} items=${trail.getItems().length}`);
  },
);
