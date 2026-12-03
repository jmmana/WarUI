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
    featureId: 'SKEL-A02-F04',
    title: 'Card preset',
    description: 'variant="card" combines a media block and text lines.',
    expectedBehavior:
      'A card placeholder shows while loading and the profile appears afterwards.',
    controls: [num('lines', 'lines', 3, 1, 4)],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(
        doc,
        [
          ['loading', true],
          ['variant', 'card'],
          ['lines', String(values.lines)],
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
      ['variant', 'card'],
      ['lines', '3'],
    ]),
);
