import {
  check,
  choice,
  profile,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A07-F12',
    title: 'RTL card header symmetry',
    description:
      'A card skeleton mirrors its media and text lines in rtl and reveals the loaded card.',
    expectedBehavior:
      'Card skeleton elements mirror cleanly in rtl and reveal the loaded card.',
    controls: [
      choice('dir', 'Direction', 'ltr', ['ltr', 'rtl']),
      check('loading', 'Loading', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(
        doc,
        [
          ['variant', 'card'],
          ['dir', String(values.dir)],
        ],
        profile(doc),
      );
      el.loading = values.loading === true;
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['variant', 'card'],
      ['dir', 'rtl'],
      ['loading', true],
    ]),
);
