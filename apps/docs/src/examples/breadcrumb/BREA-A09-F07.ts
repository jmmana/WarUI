import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A09-F07',
    title: 'Locale-aware sorting of menu entries',
    description: 'Menu entries sort by collation and numbers.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'numeric',
        label: 'Numeric sort',
        type: 'checkbox',
        default: true,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'collation, numericSort',
        description: 'Menu entries sort by collation and numbers.',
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
    trail.numericSort = values.numeric !== false;
    trail.locale = 'en';
    trail.siblingsMenu = true;
    trail.items = [
      {
        label: 'Docs',
        href: '#d',
        siblings: ['item 10', 'item 2', 'Item 1'].map((label) => ({
          label,
          href: '#' + label,
        })),
      },
      { label: 'Page' },
    ];
    show(() => `numericSort=${trail.numericSort}`);
  },
);
