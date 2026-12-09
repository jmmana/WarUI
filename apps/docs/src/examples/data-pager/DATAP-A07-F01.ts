import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A07-F01',
    title: 'Right-to-left mirroring',
    description: 'The layout and arrows mirror in right-to-left.',
    expectedBehavior: 'The layout mirrors completely.',
    controls: [choice('dir', 'Direction', 'rtl', ['rtl', 'ltr', 'auto'])],
    render(target, values) {
      dataPager(target, [
        ['total', '95'],
        ['numbered', true],
        ['dir', String(values.dir)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['dir', 'rtl'],
    ]),
);
