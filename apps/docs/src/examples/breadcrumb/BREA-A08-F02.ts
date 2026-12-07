import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A08-F02',
    title: 'Light and dark themes',
    description:
      'The trail follows the system or a chosen theme and fires themechange.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'theme',
        label: 'Theme',
        type: 'select',
        default: 'auto',
        options: [
          { value: 'auto', label: 'auto' },
          { value: 'light', label: 'light' },
          { value: 'dark', label: 'dark' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'theme, themechange',
        description:
          'The trail follows the system or a chosen theme and fires themechange.',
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
    trail.addEventListener('themechange', (e) =>
      show(() => `themechange -> ${(e as CustomEvent).detail.theme}`),
    );
    trail.theme = String(values.theme) as 'auto';
    show(() => `theme=${trail.theme}`);
  },
);
