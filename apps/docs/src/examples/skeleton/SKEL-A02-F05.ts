import {
  action,
  num,
  profile,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A02-F05',
    title: 'List-item preset',
    description:
      'variant="list-item" pairs an avatar with text lines, repeated by count.',
    expectedBehavior:
      'count rows render while loading and the content appears afterwards.',
    controls: [num('count', 'count', 3, 1, 6)],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(
        doc,
        [
          ['loading', true],
          ['variant', 'list-item'],
          ['count', String(values.count)],
        ],
        profile(doc),
      );
      target.append(
        stack(
          doc,
          el,
          action(doc, 'Toggle Loading', () => el.setLoading(!el.isLoading())),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'list-item'],
      ['count', '3'],
    ]),
);
