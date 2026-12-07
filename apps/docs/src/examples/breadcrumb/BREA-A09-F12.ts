import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A09-F12',
    title: 'Locale switching keeps the path',
    description: 'Switching locale rewrites links and keeps the path.',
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
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'localeRoutes, switchLocale(), localechange',
        description: 'Switching locale rewrites links and keeps the path.',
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
    trail.localeRoutes = { en: '', es: '/es' };
    trail.locale = 'en';
    trail.addEventListener('localechange', (e) =>
      show(() => `localechange -> ${(e as CustomEvent).detail.locale}`),
    );
    trail.switchLocale(String(values.locale));
    show(() =>
      trail
        .getItems()
        .map((i) => i.href ?? '-')
        .join(' '),
    );
  },
);
