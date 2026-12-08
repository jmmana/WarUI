import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A10-F03',
    title: 'Angular component',
    description: 'Inputs and outputs map to the same API.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      { name: 'signals', label: 'Signals', type: 'checkbox', default: false },
    ],
    api: [
      {
        kind: 'property',
        name: 'WarBreadcrumbComponent',
        description: 'Inputs and outputs map to the same API.',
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
    show(() => `inputs -> properties: items=${trail.items.length}`);
  },
);
