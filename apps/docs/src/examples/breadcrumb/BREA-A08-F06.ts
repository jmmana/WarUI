import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A08-F06',
    title: 'Link state styling',
    description:
      'Underline policy and link state tokens control hover, visited and active.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'underline',
        label: 'Underline',
        type: 'select',
        default: 'auto',
        options: [
          { value: 'auto', label: 'auto' },
          { value: 'always', label: 'always' },
          { value: 'hover', label: 'hover' },
          { value: 'none', label: 'none' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'underline, --war-breadcrumb-link-*',
        description:
          'Underline policy and link state tokens control hover, visited and active.',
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
    trail.underline = String(values.underline) as 'auto';
    show(() => `underline=${trail.underline}`);
  },
);
