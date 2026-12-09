import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A07-F05',
    title: 'Collapsed items button',
    description: 'The ellipsis button names the hidden count and its state.',
    expectedBehavior: 'The ellipsis shows its name, count and state.',
    controls: [
      {
        name: 'mode',
        label: 'Expand mode',
        type: 'select',
        default: 'ellipsis',
        options: [
          { value: 'ellipsis', label: 'ellipsis' },
          { value: 'menu', label: 'menu' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'ellipsisLabel',
        description:
          'The ellipsis button names the hidden count and its state.',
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
    trail.maxItems = 3;
    trail.overflowMode = String(values.mode) as 'menu';
    inspect((root) => {
      const button = root.querySelector('[part="ellipsis"]');
      return `name: "${button?.getAttribute('aria-label')}"\nexpanded: ${button?.getAttribute('aria-expanded')}\npopup: ${button?.getAttribute('aria-haspopup') ?? 'none'}`;
    });
  },
);
