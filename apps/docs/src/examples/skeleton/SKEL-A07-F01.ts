import {
  choice,
  profile,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A07-F01',
    title: 'Automatic RTL layout mirroring',
    description:
      'An avatar and text-line skeleton mirrors when the direction changes between ltr and rtl.',
    expectedBehavior:
      'Avatar and text lines mirror cleanly between ltr and rtl; sizes stay the same and placeholders stay aria-hidden.',
    controls: [choice('dir', 'Direction', 'ltr', ['ltr', 'rtl', 'auto'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(
        doc,
        [
          ['variant', 'list-item'],
          ['lines', '3'],
          ['dir', String(values.dir)],
        ],
        profile(doc),
      );
      el.loading = true;
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['variant', 'list-item'],
      ['lines', '3'],
      ['dir', 'rtl'],
      ['loading', true],
    ]),
);
