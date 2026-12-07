import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A10-F04',
    title: 'Vue wrapper',
    description: 'Expanded works with v-model.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      { name: 'expanded', label: 'Expanded', type: 'checkbox', default: false },
    ],
    api: [
      {
        kind: 'property',
        name: 'WarBreadcrumb, v-model:expanded',
        description: 'Expanded works with v-model.',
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
    trail.expanded = values.expanded === true;
    show(
      () =>
        `expanded=${trail.expanded} attribute=${trail.hasAttribute('expanded')}`,
    );
  },
);
