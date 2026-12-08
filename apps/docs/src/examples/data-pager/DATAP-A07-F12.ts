import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A07-F12',
    title: 'Vertical and complex scripts',
    description:
      'writing-mode lays the pager out vertically and labels are not clipped.',
    expectedBehavior: 'Labels adapt and are not clipped.',
    controls: [
      choice('mode', 'Writing mode', 'vertical-rl', [
        'vertical-rl',
        'vertical-lr',
        'horizontal-tb',
      ]),
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '95'],
        ['writing-mode', String(values.mode)],
        ['summary', true],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['writing-mode', 'vertical-rl'],
    ]),
);
