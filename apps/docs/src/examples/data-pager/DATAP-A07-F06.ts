import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A07-F06',
    title: 'Numbering systems and digits',
    description:
      'numbering-system changes the digits while values stay plain numbers.',
    expectedBehavior: 'Digits change and values stay plain.',
    controls: [
      choice('system', 'Digits', 'arab', ['arab', 'latn', 'deva', 'thai']),
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '1234'],
        ['summary', true],
        ['total-label', 'rows'],
        ['numbering-system', String(values.system)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '1234'],
      ['numbering-system', 'arab'],
    ]),
);
