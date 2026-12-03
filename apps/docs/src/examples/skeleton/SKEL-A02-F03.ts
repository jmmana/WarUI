import {
  choice,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A02-F03',
    title: 'Circle / avatar',
    description:
      'variant="circle" renders a crisp circle sized by width or height.',
    expectedBehavior: 'A circle renders at the selected diameter.',
    controls: [
      choice('size', 'size', '48px', ['32px', '48px', '72px', '96px']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        stack(
          doc,
          skeleton(doc, [
            ['loading', true],
            ['variant', 'circle'],
            ['width', String(values.size)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'circle'],
      ['width', '48px'],
    ]),
);
