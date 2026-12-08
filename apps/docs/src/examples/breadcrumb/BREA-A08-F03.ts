import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A08-F03',
    title: 'High contrast theme',
    description:
      'A dedicated theme with underlined links and strong focus rings.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      { name: 'on', label: 'High contrast', type: 'checkbox', default: true },
    ],
    api: [
      {
        kind: 'property',
        name: 'theme="high-contrast"',
        description:
          'A dedicated theme with underlined links and strong focus rings.',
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
    trail.theme = values.on === false ? 'auto' : 'high-contrast';
    show(() => `theme=${trail.theme}`);
  },
);
