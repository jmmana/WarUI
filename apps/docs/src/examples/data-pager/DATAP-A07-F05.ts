import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A07-F05',
    title: 'Bidirectional text',
    description:
      'Mixed-direction labels are isolated so their order stays stable.',
    expectedBehavior: 'Text keeps a stable order.',
    controls: [
      choice('sample', 'Sample', 'عناصر (items)', [
        'عناصر (items)',
        'פריטים 10',
        'rows',
      ]),
      choice('bidi', 'Mode', 'isolate', ['isolate', 'plaintext']),
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '95'],
        ['total-label', String(values.sample)],
        ['bidi', String(values.bidi)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['bidi', 'isolate'],
    ]),
);
