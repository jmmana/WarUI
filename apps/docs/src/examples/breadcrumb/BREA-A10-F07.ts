import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A10-F07',
    title: 'Router integration per framework',
    description: 'A router adapter builds the trail from the current path.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'path',
        label: 'Path',
        type: 'select',
        default: '/docs/api',
        options: [
          { value: '/', label: '/' },
          { value: '/docs', label: '/docs' },
          { value: '/docs/api', label: '/docs/api' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'routerAdapter, useBreadcrumbRoutes()',
        description: 'A router adapter builds the trail from the current path.',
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
    trail.items = [];
    trail.routerAdapter = {
      currentPath: () => String(values.path),
      routes: [
        { path: '/', label: 'Home' },
        { path: '/docs', label: 'Docs' },
        { path: '/docs/api', label: 'API' },
      ],
    };
    show(() =>
      trail
        .getItems()
        .map((i) => i.label)
        .join(' / '),
    );
  },
);
