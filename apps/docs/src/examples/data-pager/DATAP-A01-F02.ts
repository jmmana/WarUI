import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A01-F02',
    title: 'Total items and page count',
    description:
      'Computes the page count from the total and page size, including the empty set.',
    expectedBehavior:
      'Moving the total slider updates the page count live; a total of 0 shows No pages.',
    controls: [
      {
        name: 'total',
        label: 'Total items',
        type: 'number',
        default: 95,
        min: 0,
        max: 100000,
      },
    ],
    render(target, values) {
      dataPager(target, [
        ['total', String(values.total)],
        ['page-size', '10'],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['page-size', '10'],
    ]),
);
