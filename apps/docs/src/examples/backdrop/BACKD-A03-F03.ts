import {
  backdropDemo,
  backdropExample,
  backdropSource,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A03-F03',
    title: 'Determinate progress',
    description:
      'progress (0-100) shows a bar with the percentage; updates are rendered at most every 100 ms.',
    expectedBehavior: 'The bar follows the slider.',
    controls: [
      {
        name: 'progress',
        label: 'Progress (%)',
        type: 'number',
        default: 40,
        min: 0,
        max: 100,
      },
    ],
    render(target, v) {
      void v;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Uploading'],
        ['progress', String(v.progress)],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['message', 'Uploading'],
      ['progress', '40'],
    ]),
);
