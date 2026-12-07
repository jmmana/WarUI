import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A11-F01',
    title: 'Rendering cost for deep trails',
    description: 'Only changed items are counted and updates are batched.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'levels',
        label: 'Levels',
        type: 'range',
        default: 12,
        min: 2,
        max: 30,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'renderStats, batch',
        description: 'Only changed items are counted and updates are batched.',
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
    const make = (n: number) =>
      Array.from({ length: n }, (_, i) => ({
        label: `Level ${i + 1}`,
        href: `#l${i}`,
      }));
    trail.items = make(Number(values.levels));
    void trail.updateComplete
      .then(() =>
        trail.batch(() => {
          trail.items = [
            ...make(Number(values.levels) - 1),
            { label: 'Changed' },
          ];
        }),
      )
      .then((r) =>
        show(() => `renders=${r.renders} itemsUpdated=${r.itemsUpdated}`),
      );
    show(() => 'measuring');
  },
);
