import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A07-F02',
    title: 'Ordered list structure',
    description:
      'The steps are a list and report the full count even when collapsed.',
    expectedBehavior:
      'The list reports the right count even when items are collapsed.',
    controls: [
      {
        name: 'count',
        label: 'Number of items',
        type: 'number',
        default: 5,
        min: 2,
        max: 5,
      },
      {
        name: 'collapsed',
        label: 'Collapsed',
        type: 'checkbox',
        default: true,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'listSemantics, reportSetSize',
        description:
          'The steps are a list and report the full count even when collapsed.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Shop', href: '#shop' },
      { label: 'Shoes', href: '#shoes' },
      { label: 'Trail shoes', href: '#trail' },
      { label: 'Model X200' },
    ];
    const out = document.createElement('output');
    out.style.cssText =
      'display:block;font-family:monospace;font-size:0.8em;white-space:pre-wrap';
    out.textContent = 'Inspector: loading';
    queueMicrotask(() => trail.after(out));
    const inspect = (render: (root: ShadowRoot) => string) =>
      void trail.updateComplete.then(() => {
        out.textContent = `Inspector\n${render(trail.shadowRoot as ShadowRoot)}`;
      });
    trail.items = trail.items.slice(0, Number(values.count));
    trail.reportSetSize = true;
    trail.maxItems = values.collapsed === true ? 3 : 0;
    inspect((root) => {
      const items = Array.from(root.querySelectorAll('li[part="item"]'));
      return `list items rendered: ${items.length}\nset size reported: ${items.map((item) => item.getAttribute('aria-setsize') ?? '-').join(', ')}`;
    });
  },
);
