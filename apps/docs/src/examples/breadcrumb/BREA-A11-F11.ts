import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A11-F11',
    title: 'Error and empty states',
    description: 'Fallback items, an error message or an empty template.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'state',
        label: 'State',
        type: 'select',
        default: 'error',
        options: [
          { value: 'error', label: 'error' },
          { value: 'empty', label: 'empty' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'fallbackItems, error, emptyTemplate',
        description: 'Fallback items, an error message or an empty template.',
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
    trail.items = [];
    trail.fallbackItems = [{ label: 'Home', href: '#home' }];
    if (values.state === 'error') trail.error = 'Could not load the path';
    show(() => `state=${values.state}`);
  },
);
