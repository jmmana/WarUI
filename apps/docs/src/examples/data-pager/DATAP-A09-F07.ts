import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A09-F07',
    title: 'Error boundaries and recovery',
    description:
      'A failed request shows an error with Retry and returns to the last good page.',
    expectedBehavior: 'The pager shows an error state and recovers.',
    controls: [choice('fault', 'Fault', 'network', ['network', 'timeout'])],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['server', true],
      ]);
      let fail = true;
      pager.addEventListener('war-page-changed', (event: Event) => {
        const { requestId } = (event as CustomEvent<{ requestId: number }>)
          .detail;
        setTimeout(() => {
          if (fail) pager.fail(requestId, `${String(values.fault)} error`);
          else pager.complete(requestId);
          fail = !fail;
        }, 300);
      });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['server', true],
    ]),
);
