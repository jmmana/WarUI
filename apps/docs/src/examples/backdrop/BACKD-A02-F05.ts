import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A02-F05',
    title: 'Touch gestures',
    description:
      'swipe dismisses the backdrop by dragging past swipe-threshold pixels in the chosen direction.',
    expectedBehavior:
      'Drag down on the dim layer further than the threshold to close.',
    controls: [
      choice('swipe', 'Swipe', 'down', [
        'none',
        'down',
        'up',
        'left',
        'right',
        'any',
      ]),
    ],
    render(target, v) {
      const demo = backdropDemo(target, [
        ['open', true],
        ['swipe', String(v.swipe)],
        ['swipe-threshold', '60'],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['swipe', 'down'],
      ['swipe-threshold', '60'],
    ]),
);
