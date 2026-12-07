import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A11-F07',
    title: 'Lazy-loaded optional modules',
    description: 'Optional modules load once, on demand.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      { name: 'preload', label: 'Preload', type: 'checkbox', default: true },
    ],
    api: [
      {
        kind: 'property',
        name: 'loadModule(), preload, moduleloaded',
        description: 'Optional modules load once, on demand.',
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
    trail.modules = { menu: async () => ({ ready: true }) };
    trail.addEventListener('moduleloaded', (e) =>
      show(() => `moduleloaded: ${(e as CustomEvent).detail.name}`),
    );
    if (values.preload !== false) void trail.loadModule('menu');
    show(() => 'waiting');
  },
);
