import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A11-F06',
    title: 'Throttled prefetch',
    description: 'Prefetch waits and stops at a limit.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'limit',
        label: 'Limit',
        type: 'range',
        default: 1,
        min: 1,
        max: 5,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'prefetchDelay, prefetchLimit',
        description: 'Prefetch waits and stops at a limit.',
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
    trail.prefetch = true;
    trail.prefetchLimit = Number(values.limit);
    trail.prefetchDelay = 50;
    let seen = 0;
    trail.addEventListener('war-breadcrumb-prefetch', () => {
      seen++;
      show(() => `prefetched=${seen} (limit ${trail.prefetchLimit})`);
    });
    show(() => 'hover the links');
  },
);
