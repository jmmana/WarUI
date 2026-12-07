import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A10-F05',
    title: 'Blazor component',
    description: 'Attribute names match the Blazor parameters.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'wrap',
        label: 'LabelWrap',
        type: 'select',
        default: 'wrap',
        options: [
          { value: 'truncate', label: 'truncate' },
          { value: 'wrap', label: 'wrap' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: '<WarBreadcrumb>, EventCallback',
        description: 'Attribute names match the Blazor parameters.',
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
    trail.setAttribute('label-wrap', String(values.wrap));
    show(() => `labelWrap=${trail.labelWrap}`);
  },
);
