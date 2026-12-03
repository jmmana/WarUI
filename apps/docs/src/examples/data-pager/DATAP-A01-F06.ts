import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A01-F06',
    title: 'Page size options',
    description: 'Offers a list of sizes with a default, including All.',
    expectedBehavior:
      'The select lists the sizes; choosing one keeps the first visible item in view.',
    controls: [
      { name: 'sizes', label: 'Sizes', type: 'text', default: '10,25,50,all' },
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '240'],
        ['page-sizes', String(values.sizes)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '240'],
      ['page-sizes', '10,25,50,all'],
    ]),
);
