import {
  button,
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A01-F09',
    title: 'Reset on data change',
    description:
      'Returns to the first page when the filters or sorting signature changes.',
    expectedBehavior:
      'On page 4, applying a new filter goes back to page 1; re-applying the same filter keeps the page.',
    controls: [choice('rule', 'reset-on', 'change', ['change', 'never'])],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '100'],
        ['page', '4'],
        ['reset-on', String(values.rule)],
        ['reset-key', 'all'],
      ]);
      button(target, 'Filter: open', () => {
        pager.resetKey = 'open';
      });
      button(target, 'Filter: all', () => {
        pager.resetKey = 'all';
      });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '100'],
      ['reset-on', 'change'],
    ]),
);
