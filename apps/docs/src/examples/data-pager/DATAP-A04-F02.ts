import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A04-F02',
    title: 'Sync with URL parameters',
    description:
      'Page and size are written to the address and restored on load; invalid values are ignored.',
    expectedBehavior: 'After paging the address shows ?page and ?size.',
    controls: [
      {
        name: 'sync',
        label: 'Sync with the URL',
        type: 'checkbox',
        default: true,
      },
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '95'],
        ...(values.sync ? ([['sync-url', true]] as const) : []),
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['sync-url', true],
    ]),
);
