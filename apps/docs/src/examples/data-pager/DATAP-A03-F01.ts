import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A03-F01',
    title: 'Range summary text',
    description:
      'Shows text such as 11-20 of 243 with locale number formatting.',
    expectedBehavior:
      'The summary updates as pages change; large numbers use separators.',
    controls: [
      {
        name: 'total',
        label: 'Total items',
        type: 'number',
        default: 243,
        min: 0,
        max: 100000,
      },
    ],
    render(target, values) {
      dataPager(target, [
        ['total', String(values.total)],
        ['page', '2'],
        ['summary', true],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '243'],
      ['summary', true],
    ]),
);
