import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A11-F10',
    title: 'Deterministic rendering for snapshots',
    description: 'Seeded ids and a frozen clock.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'seed',
        label: 'Seed',
        type: 'range',
        default: 7,
        min: 1,
        max: 99,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'testMode, seed, freezeTime',
        description: 'Seeded ids and a frozen clock.',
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
    trail.testMode = true;
    trail.seed = Number(values.seed);
    trail.freezeTime = 1700000000000;
    show(() => `${trail.nextId()} ${trail.now()}`);
  },
);
