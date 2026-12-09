import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A11-F02',
    title: 'Efficient measurement',
    description: 'Widths are cached and resize work is debounced.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'debounce',
        label: 'Debounce (ms)',
        type: 'range',
        default: 100,
        min: 0,
        max: 500,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'resizeDebounce, measureCache',
        description: 'Widths are cached and resize work is debounced.',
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
    trail.resizeDebounce = Number(values.debounce);
    show(
      () =>
        `measure('Shop')=${trail.measure('Shop')} cache=${trail.measureCache.size} remeasures=${trail.renderStats.remeasures}`,
    );
  },
);
