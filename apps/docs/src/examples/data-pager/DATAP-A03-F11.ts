import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A03-F11',
    title: 'Per-page performance hints',
    description:
      'Warns when the page size is large for the data source; the threshold is data.',
    expectedBehavior: 'Choosing a size above the threshold shows a warning.',
    controls: [
      {
        name: 'max',
        label: 'Recommended maximum',
        type: 'number',
        default: 50,
        min: 10,
        max: 500,
      },
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '5000'],
        ['page-size', '100'],
        ['max-recommended', String(values.max)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '5000'],
      ['max-recommended', '50'],
    ]),
);
