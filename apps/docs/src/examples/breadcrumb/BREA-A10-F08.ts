import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A10-F08',
    title: 'Event mapping across frameworks',
    description: 'Events can be renamed to each framework convention.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      { name: 'map', label: 'Map events', type: 'checkbox', default: true },
    ],
    api: [
      {
        kind: 'property',
        name: 'events, eventMap',
        description: 'Events can be renamed to each framework convention.',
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
    if (values.map !== false)
      trail.eventMap = { 'breadcrumb-expand-change': 'expandedChange' };
    trail.addEventListener('expandedChange', () =>
      show(() => 'expandedChange received'),
    );
    show(() => `eventMap=${JSON.stringify(trail.eventMap ?? {})}`);
  },
);
