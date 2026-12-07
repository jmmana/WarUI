import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A03-F12',
    title: 'Result count with filters',
    description:
      'Shows the filtered count against the full total; both update live.',
    expectedBehavior: 'Changing the filtered count updates the text.',
    controls: [
      {
        name: 'filtered',
        label: 'Filtered results',
        type: 'number',
        default: 42,
        min: 0,
        max: 243,
      },
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '243'],
        ['filtered-total', String(values.filtered)],
        ['summary', true],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '243'],
      ['filtered-total', '42'],
    ]),
);
