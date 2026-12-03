import {
  action,
  check,
  choice,
  eventLog,
  num,
  profile,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
  wait,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A01-F08',
    title: 'Coordinated group',
    description: 'Skeletons that share a group name load and shimmer together.',
    expectedBehavior:
      'One toggle changes every card of the group and their shimmer stays in phase.',
    controls: [
      choice('animation', 'animation', 'wave', ['wave', 'pulse', 'none']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const cards = [1, 2, 3, 4].map(() => {
        const el = skeleton(
          doc,
          [
            ['group', 'cards'],
            ['variant', 'card'],
            ['animation', String(values.animation)],
          ],
          profile(doc),
        );
        el.loading = true;
        return el;
      });
      target.append(
        stack(
          doc,
          ...cards,
          action(doc, 'Toggle All Loading', () =>
            cards[0]?.setLoading(!cards[0].isLoading()),
          ),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['group', 'cards'],
      ['variant', 'card'],
      ['loading', true],
    ]),
);
