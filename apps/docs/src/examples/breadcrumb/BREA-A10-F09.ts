import { WarBreadcrumb } from '@warlockcode/warui';
import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A10-F09',
    title: 'Server rendering and hydration',
    description: 'Server markup is adopted without a flash.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'ssr',
        label: 'Hydrate server markup',
        type: 'checkbox',
        default: true,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'ssr, hydrate, staticFallback',
        description: 'Server markup is adopted without a flash.',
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
    const html = WarBreadcrumb.renderStatic(trail.items, 'Breadcrumb');
    show(() => html);
  },
);
