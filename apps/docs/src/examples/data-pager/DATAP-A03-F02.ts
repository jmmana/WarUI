import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A03-F02',
    title: 'Total count display',
    description: 'Shows the total with a unit; an unknown total shows a hint.',
    expectedBehavior:
      'With a total the unit follows it; clearing the total shows Total unknown.',
    controls: [
      { name: 'known', label: 'Total known', type: 'checkbox', default: true },
      { name: 'unit', label: 'Unit', type: 'text', default: 'rows' },
    ],
    render(target, values) {
      dataPager(target, [
        ...(values.known ? ([['total', '243']] as const) : []),
        ...(values.known ? [] : ([['has-next', true]] as const)),
        ['total-label', String(values.unit)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '243'],
      ['total-label', 'rows'],
    ]),
);
