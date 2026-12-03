import {
  action,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A03-F08',
    title: 'KPI tiles',
    description: 'Label and value placeholders keep dashboard tiles balanced.',
    expectedBehavior:
      'Three balanced tiles show placeholders and then the metric numbers.',
    controls: [],
    render(target, values) {
      const doc = target.ownerDocument;
      const grid = doc.createElement('div');
      grid.style.cssText =
        'display:grid;grid-template-columns:repeat(auto-fit,minmax(6rem,1fr));gap:var(--war-space-md)';
      const tiles = ['Users 1,204', 'Revenue 8.4k', 'Errors 3'].map((text) => {
        const tile = skeleton(doc, [
          ['variant', 'rect'],
          ['height', '3rem'],
        ]);
        tile.append(text);
        tile.loading = true;
        grid.append(tile);
        return tile;
      });
      target.append(
        stack(
          doc,
          grid,
          action(doc, 'Load Metrics', () => {
            for (const tile of tiles) tile.loading = false;
          }),
          action(doc, 'Reload', () => {
            for (const tile of tiles) tile.loading = true;
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['variant', 'rect'],
      ['height', '3rem'],
      ['loading', true],
    ]),
);
