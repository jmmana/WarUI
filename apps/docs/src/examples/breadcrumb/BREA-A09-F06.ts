import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A09-F06',
    title: 'Readable labels from localised paths',
    description: 'Decoded, title-cased URL segments.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      { name: 'title', label: 'Title case', type: 'checkbox', default: true },
    ],
    api: [
      {
        kind: 'property',
        name: 'segmentLabels, decodeSegments, titleCase',
        description: 'Decoded, title-cased URL segments.',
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
    trail.fromUrl = '/gu%C3%ADas/primeros-pasos';
    trail.decodeSegments = true;
    trail.titleCase = values.title !== false;
    show(() =>
      trail
        .getItems()
        .map((i) => i.label)
        .join(' / '),
    );
  },
);
