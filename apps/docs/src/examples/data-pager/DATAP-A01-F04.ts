import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A01-F04',
    title: 'Server-side paging',
    description:
      'Requests pages from the host, shows a loading state and ignores stale replies.',
    expectedBehavior:
      'Clicking Next shows loading; only the reply for the latest request is applied, so quick clicks never show an old page.',
    controls: [],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['server', true],
        ['total', '200'],
      ]);
      pager.addEventListener('war-page-change', (event) => {
        const { requestId } = (event as CustomEvent<{ requestId: number }>)
          .detail;
        setTimeout(() => pager.complete(requestId), 400 + Math.random() * 600);
      });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['server', true],
      ['total', '200'],
    ]),
);
