import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A07-F12',
    title: 'Vertical and complex scripts',
    description:
      'writing-mode vertical-rl or vertical-lr lays the status text vertically, with a roomy line height and wrapping so scripts with tall or joined letters are never clipped.',
    expectedBehavior: 'The status text runs vertically without clipping.',
    controls: [
      choice('writing-mode', 'Writing mode', 'vertical-rl', [
        'horizontal-tb',
        'vertical-rl',
        'vertical-lr',
      ]),
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      void doc;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', '\u65E5\u672C\u8A9E\u306E\u4FDD\u5B58\u4E2D'],
        ['writing-mode', String(v['writing-mode'])],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['message', 'Saving'],
      ['writing-mode', 'vertical-rl'],
    ]),
);
