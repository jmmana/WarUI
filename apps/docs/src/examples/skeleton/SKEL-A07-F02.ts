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
    featureId: 'SKEL-A07-F02',
    title: 'Wave shimmer direction in RTL',
    description:
      'The wave highlight sweeps with the reading direction of the skeleton.',
    expectedBehavior:
      'The shimmer wave runs left to right in ltr and right to left in rtl; it stops under reduced motion.',
    controls: [
      choice('dir', 'Direction', 'ltr', ['ltr', 'rtl']),
      choice('variant', 'Shape', 'card', ['text', 'rect', 'card']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(
        doc,
        [
          ['variant', String(values.variant)],
          ['animation', 'wave'],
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
      ['variant', 'card'],
      ['animation', 'wave'],
      ['dir', 'rtl'],
      ['loading', true],
    ]),
);
