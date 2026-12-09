import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A08-F08',
    title: 'Runtime theme switching',
    description:
      'setTheme switches one trail at runtime with an optional fade.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'theme',
        label: 'Theme',
        type: 'select',
        default: 'dark',
        options: [
          { value: 'light', label: 'light' },
          { value: 'dark', label: 'dark' },
          { value: 'high-contrast', label: 'high-contrast' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'setTheme(), themeTransition',
        description:
          'setTheme switches one trail at runtime with an optional fade.',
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
    trail.themeTransition = true;
    trail.setTheme(String(values.theme) as 'dark');
    show(() => `theme=${trail.theme}`);
  },
);
