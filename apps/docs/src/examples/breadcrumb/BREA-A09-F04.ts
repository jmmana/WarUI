import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A09-F04',
    title: 'Per-locale item labels',
    description: 'Labels per locale with fallback locales.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'locale',
        label: 'Locale',
        type: 'select',
        default: 'es',
        options: [
          { value: 'en', label: 'en' },
          { value: 'es', label: 'es' },
          { value: 'de', label: 'de' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'labels, locale, fallbackLocales',
        description: 'Labels per locale with fallback locales.',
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
    trail.labels = { shop: { en: 'Shop', es: 'Tienda' } };
    trail.fallbackLocales = ['en'];
    trail.locale = String(values.locale);
    show(() =>
      trail
        .getItems()
        .map((i) => i.label)
        .join(' / '),
    );
  },
);
