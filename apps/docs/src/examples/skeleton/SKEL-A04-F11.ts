import {
  action,
  profile,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A04-F11',
    title: 'Scroll-container safety',
    description:
      'Skeleton rows inside a scrolling feed render cleanly and reveal their items without a scroll jump.',
    expectedBehavior:
      'Skeleton rows render cleanly inside the scroll container and reveal items smoothly.',
    controls: [],
    render(target, _values) {
      const doc = target.ownerDocument;
      const feed = doc.createElement('div');
      feed.style.cssText =
        'max-block-size:12rem;overflow:auto;display:grid;gap:var(--war-space-sm)';
      feed.tabIndex = 0;
      feed.setAttribute('role', 'region');
      feed.setAttribute('aria-label', 'Feed');
      const rows = Array.from({ length: 8 }, (_, index) => {
        const row = skeleton(
          doc,
          [
            ['loading', true],
            ['variant', 'list-item'],
            ['lines', '2'],
            ['height', '4rem'],
          ],
          profile(doc, `Post ${index + 1}`),
        );
        feed.append(row);
        return row;
      });
      target.append(
        stack(
          doc,
          feed,
          action(doc, 'Complete Load', () => {
            for (const row of rows) row.loading = false;
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'list-item'],
      ['height', '4rem'],
    ]),
);
