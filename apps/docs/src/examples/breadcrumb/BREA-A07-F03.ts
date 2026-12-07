import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A07-F03',
    title: 'Current page marking',
    description: 'The current step is marked, with or without a link.',
    expectedBehavior:
      'The inspector shows the current state on the last item in both modes.',
    controls: [
      { name: 'link', label: 'Link current', type: 'checkbox', default: false },
      {
        name: 'value',
        label: 'Current value',
        type: 'select',
        default: 'page',
        options: [
          { value: 'page', label: 'page' },
          { value: 'location', label: 'location' },
          { value: 'step', label: 'step' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'current, currentValue',
        description: 'The current step is marked, with or without a link.',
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
    trail.linkCurrent = values.link === true;
    trail.currentValue = String(values.value) as 'page';
    inspect((root) => {
      const current = root.querySelector('[aria-current]');
      return `${current?.tagName.toLowerCase()} aria-current=${current?.getAttribute('aria-current')}`;
    });
  },
);
