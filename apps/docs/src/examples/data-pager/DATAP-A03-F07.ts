import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A03-F07',
    title: 'Progress and position bar',
    description:
      'A bar shows the position in the data set; moving it jumps to that page.',
    expectedBehavior: 'Dragging the bar and releasing goes to that page.',
    controls: [
      {
        name: 'total',
        label: 'Total items',
        type: 'number',
        default: 300,
        min: 10,
        max: 2000,
      },
    ],
    render(target, values) {
      dataPager(target, [
        ['total', String(values.total)],
        ['progress', true],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '300'],
      ['progress', true],
    ]),
);
