import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A03-F10',
    title: 'Last updated and freshness',
    description: 'Shows when data was loaded with a refresh button.',
    expectedBehavior: 'Refresh updates the time to now.',
    controls: [
      { name: 'on', label: 'Show freshness', type: 'checkbox', default: true },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [['total', '243']]);
      if (values.on) pager.updatedAt = Date.now() - 120000;
      pager.addEventListener('war-page-refresh', () => {
        pager.updatedAt = Date.now();
      });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '243'],
      ['updated-at', '2026-12-01T10:00:00Z'],
    ]),
);
