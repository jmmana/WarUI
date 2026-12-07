import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A07-F08',
    title: 'Hidden decorative separators',
    description: 'Separators are hidden from assistive technology.',
    expectedBehavior:
      'The inspector shows no separator nodes in the accessibility tree.',
    controls: [
      {
        name: 'separator',
        label: 'Separator type',
        type: 'select',
        default: '/',
        options: [
          { value: '/', label: '/' },
          { value: '>', label: '>' },
          { value: '|', label: '|' },
          { value: '·', label: '·' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'separator, decorative',
        description: 'Separators are hidden from assistive technology.',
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
    trail.separator = String(values.separator);
    inspect((root) => {
      const seps = Array.from(root.querySelectorAll('[part="separator"]'));
      return `${seps.length} separators, hidden from AT: ${seps.every((sep) => sep.getAttribute('aria-hidden') === 'true')}`;
    });
  },
);
