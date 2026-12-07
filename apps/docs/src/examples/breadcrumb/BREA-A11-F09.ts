import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A11-F09',
    title: 'Stable test hooks',
    description: 'Predictable test ids and an idle promise.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      { name: 'ids', label: 'Show ids', type: 'checkbox', default: true },
    ],
    api: [
      {
        kind: 'property',
        name: 'data-testid, getItems(), whenIdle()',
        description: 'Predictable test ids and an idle promise.',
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
    void trail
      .whenIdle()
      .then(() =>
        show(() =>
          [...(trail.shadowRoot?.querySelectorAll('[data-testid]') ?? [])]
            .map((e) => e.getAttribute('data-testid'))
            .join(', '),
        ),
      );
    show(() => 'waiting');
  },
);
