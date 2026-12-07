import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A02-F05',
    title: 'Page selector dropdown',
    description:
      'A select of pages for narrow spaces; long lists add a filter field.',
    expectedBehavior:
      'Choosing a page in the select goes there. With many pages a filter narrows the list.',
    controls: [
      {
        name: 'total',
        label: 'Total items',
        type: 'number',
        default: 95,
        min: 10,
        max: 2000,
      },
    ],
    render(target, values) {
      dataPager(target, [
        ['total', String(values.total)],
        ['variant', 'select'],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['variant', 'select'],
    ]),
);
