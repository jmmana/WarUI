import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A02-F07',
    title: 'Close button and controls',
    description:
      'close-button adds a close button in the chosen corner with an accessible close-label.',
    expectedBehavior: 'Click the corner button to close.',
    controls: [
      choice('close-button', 'Corner', 'top-end', [
        'top-end',
        'top-start',
        'bottom-end',
        'bottom-start',
      ]),
    ],
    render(target, v) {
      const demo = backdropDemo(target, [
        ['open', true],
        ['close-button', String(v['close-button'])],
        ['close-label', 'Close backdrop'],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['close-button', 'top-end'],
      ['close-label', 'Close backdrop'],
    ]),
);
