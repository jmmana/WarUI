import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A09-F09',
    title: 'Plural-aware messages',
    description: 'ICU-style plural messages for the current locale.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      { name: 'n', label: 'Count', type: 'range', default: 3, min: 0, max: 10 },
    ],
    api: [
      {
        kind: 'property',
        name: 'messageFormat, plural',
        description: 'ICU-style plural messages for the current locale.',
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
    trail.messageFormat = 'icu';
    show(() =>
      trail.plural(
        '{n, plural, one {# hidden step} other {# hidden steps}}',
        Number(values.n),
      ),
    );
  },
);
