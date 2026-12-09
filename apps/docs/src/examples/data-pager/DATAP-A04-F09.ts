import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A04-F09',
    title: 'Persistence of page size',
    description:
      'The page size is remembered under a host key; storage is optional.',
    expectedBehavior: 'Choose a size, reload the example, and it comes back.',
    controls: [
      {
        name: 'on',
        label: 'Remember the size',
        type: 'checkbox',
        default: true,
      },
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '500'],
        ...(values.on ? ([['persist-key', 'docs-demo']] as const) : []),
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '500'],
      ['persist-key', 'orders'],
    ]),
);
