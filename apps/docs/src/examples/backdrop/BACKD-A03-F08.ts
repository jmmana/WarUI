import {
  backdropDemo,
  backdropExample,
  backdropSource,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A03-F08',
    title: 'Skeleton and shimmer layer',
    description:
      'skeleton shows shimmering placeholder lines (skeleton-lines) over dimmed content; reduced motion stops the shimmer.',
    expectedBehavior: 'Grey lines shimmer over the content.',
    controls: [
      {
        name: 'skeleton-lines',
        label: 'Lines',
        type: 'number',
        default: 3,
        min: 1,
        max: 8,
      },
    ],
    render(target, v) {
      void v;
      const demo = backdropDemo(target, [
        ['open', true],
        ['skeleton', true],
        ['skeleton-lines', String(v['skeleton-lines'])],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['skeleton', true],
      ['skeleton-lines', '3'],
    ]),
);
