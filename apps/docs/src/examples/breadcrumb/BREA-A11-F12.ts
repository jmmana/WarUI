import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A11-F12',
    title: 'Performance metrics API',
    description: 'Render timings and optional performance marks.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'marks',
        label: 'Performance marks',
        type: 'checkbox',
        default: false,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'getMetrics(), metricsMarks, metrics',
        description: 'Render timings and optional performance marks.',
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
    trail.metrics = true;
    trail.metricsMarks = values.marks === true;
    void trail.updateComplete
      .then(() => {
        trail.items = [...trail.items, { label: 'More' }];
        return trail.updateComplete;
      })
      .then(() => show(() => JSON.stringify(trail.getMetrics())));
    show(() => 'measuring');
  },
);
