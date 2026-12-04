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
    featureId: 'SKEL-A07-F11',
    title: 'Locale-independent skeleton geometry',
    description:
      'A card skeleton keeps its width, height and line count in every locale.',
    expectedBehavior:
      'Skeleton geometry stays consistent across locales with no layout jump.',
    controls: [
      choice('locale', 'Locale', 'en', ['en', 'de', 'es']),
      check('loading', 'Loading', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(
        doc,
        [
          ['variant', 'card'],
          ['width', '16rem'],
          ['height', '6rem'],
          ['lines', '3'],
          ['locale', String(values.locale)],
          ['loading-label', 'Loading'],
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
      ['width', '16rem'],
      ['height', '6rem'],
      ['locale', 'de'],
      ['loading', true],
    ]),
);
