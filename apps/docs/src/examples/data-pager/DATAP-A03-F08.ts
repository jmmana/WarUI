import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A03-F08',
    title: 'Announce page changes',
    description:
      'Announces the new range politely once per change; the wording is configurable.',
    expectedBehavior:
      'Changing the page updates the status text with the configured wording.',
    controls: [
      {
        name: 'wording',
        label: 'Wording',
        type: 'text',
        default: 'Showing {first} to {last} of {total}',
      },
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '243'],
        ['announce', String(values.wording)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '243'],
      ['announce', 'Showing {first} to {last} of {total}'],
    ]),
);
