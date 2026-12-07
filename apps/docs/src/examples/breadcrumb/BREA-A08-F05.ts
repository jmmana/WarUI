import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A08-F05',
    title: 'CSS parts for deep styling',
    description:
      'Parts and the data-current marker allow styling without internals.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      { name: 'mark', label: 'Mark current', type: 'checkbox', default: true },
    ],
    api: [
      {
        kind: 'property',
        name: '::part(item), ::part(link), [data-current]',
        description:
          'Parts and the data-current marker allow styling without internals.',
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
    show(
      () =>
        `parts: ${[...(trail.shadowRoot?.querySelectorAll('[part]') ?? [])]
          .map((e) => e.getAttribute('part'))
          .filter((v, i, a) => a.indexOf(v) === i)
          .join(
            ', ',
          )}\ncurrent items: ${trail.shadowRoot?.querySelectorAll('li[data-current]').length}`,
    );
  },
);
