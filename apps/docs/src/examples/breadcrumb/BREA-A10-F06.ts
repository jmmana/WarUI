import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A10-F06',
    title: 'Typed API and definitions',
    description: 'Items keep their custom data through the typed API.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      { name: 'id', label: 'Keep ids', type: 'checkbox', default: true },
    ],
    api: [
      {
        kind: 'property',
        name: 'BreadcrumbItem<T>, BreadcrumbEventMap',
        description: 'Items keep their custom data through the typed API.',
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
    show(() => JSON.stringify(trail.getItems().map((i) => i.id ?? null)));
  },
);
