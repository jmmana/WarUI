import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A09-F10',
    title: 'Separator conventions per locale',
    description: 'Each locale can have its own separator.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'locale',
        label: 'Locale',
        type: 'select',
        default: 'ja',
        options: [
          { value: 'en', label: 'en' },
          { value: 'ja', label: 'ja' },
          { value: 'ar', label: 'ar' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'localeSeparators, separator',
        description: 'Each locale can have its own separator.',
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
    trail.localeSeparators = { ja: '\u203a', ar: '\u2039' };
    trail.locale = String(values.locale);
    show(
      () =>
        `separator=${trail.shadowRoot?.querySelector('[part=separator]')?.textContent}`,
    );
  },
);
