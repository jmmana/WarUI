import {
  action,
  check,
  choice,
  frame,
  profile,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A04-F03',
    title: 'Responsive card grid',
    description:
      'Skeleton cards fill a grid that goes from one column on mobile to three on desktop.',
    expectedBehavior:
      'Grid adapts cleanly across mobile, tablet, and desktop widths.',
    controls: [
      choice('viewport', 'Viewport', '375px', ['375px', '768px', '1200px']),
      check('loading', 'Loading', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const box = frame(doc, String(values.viewport));
      box.style.containerType = 'inline-size';
      const grid = doc.createElement('div');
      grid.style.cssText =
        'display:grid;gap:var(--war-space-md);grid-template-columns:repeat(auto-fill,minmax(min(100%,14rem),1fr))';
      box.append(grid);
      const cards = Array.from({ length: 6 }, (_, index) => {
        const el = skeleton(
          doc,
          [
            ['loading', values.loading === true ? true : 'false'],
            ['variant', 'card'],
            ['lines', '2'],
          ],
          profile(doc, `Item ${index + 1}`),
        );
        grid.append(el);
        return el;
      });
      target.append(
        stack(
          doc,
          box,
          action(doc, 'Toggle Loading', () => {
            for (const el of cards) el.loading = !el.loading;
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'card'],
      ['count', '6'],
    ]),
);
