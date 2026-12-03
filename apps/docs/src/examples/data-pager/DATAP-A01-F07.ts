import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A01-F07',
    title: 'Keep position on size change',
    description:
      'Recomputes the page so the first visible item stays visible after a size change.',
    expectedBehavior:
      'From page 3 of size 10 (item 21), choosing 25 moves to page 1; with start, it always goes to page 1.',
    controls: [
      choice('rule', 'keep-position', 'first-item', ['first-item', 'start']),
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '200'],
        ['page', '3'],
        ['keep-position', String(values.rule)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '200'],
      ['keep-position', 'first-item'],
    ]),
);
