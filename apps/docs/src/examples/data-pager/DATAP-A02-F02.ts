import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A02-F02',
    title: 'Numbered page buttons',
    description:
      'Page numbers with the current one marked. Siblings control how many show beside it.',
    expectedBehavior:
      'The current page has aria-current; raising siblings shows more numbers.',
    controls: [
      {
        name: 'siblings',
        label: 'Sibling count',
        type: 'number',
        default: 1,
        min: 0,
        max: 4,
      },
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '200'],
        ['page', '8'],
        ['numbered', true],
        ['sibling-count', String(values.siblings)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '200'],
      ['numbered', true],
      ['sibling-count', '1'],
    ]),
);
