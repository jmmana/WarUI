import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A03-F05',
    title: 'Error and retry state',
    description:
      'A failed load shows a message with Retry and keeps the last good page.',
    expectedBehavior:
      'The first attempt at page 2 fails; Retry succeeds and the page changes.',
    controls: [
      {
        name: 'fail',
        label: 'Fail the next request',
        type: 'checkbox',
        default: true,
      },
    ],
    render(target, values) {
      let failNext = values.fail === true;
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['server', true],
      ]);
      pager.addEventListener('war-page-changed', (event: Event) => {
        const { requestId } = (event as CustomEvent).detail;
        setTimeout(() => {
          if (failNext) {
            failNext = false;
            pager.fail(requestId, 'The server did not answer.');
          } else pager.complete(requestId);
        }, 400);
      });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['server', true],
      ['error', 'The server did not answer.'],
    ]),
);
