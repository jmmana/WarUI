import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A01-F11',
    title: 'Page index base and ranges',
    description:
      'Supports zero or one based indexes and exposes the first and last item of the page.',
    expectedBehavior:
      'The status shows the item range in the chosen base; page-base 0 starts page and items at 0.',
    controls: [choice('base', 'page-base', '1', ['0', '1'])],
    render(target, values) {
      dataPager(target, [
        ['total', '95'],
        ['page', values.base === '0' ? '9' : '10'],
        ['page-base', String(values.base)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['page-base', '1'],
    ]),
);
