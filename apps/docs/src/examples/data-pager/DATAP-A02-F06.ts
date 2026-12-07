import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A02-F06',
    title: 'Compact and mini modes',
    description:
      'Only arrows with the current page text. Compact can follow the available width.',
    expectedBehavior:
      'With compact on, numbers and the size selector stay but page text is short.',
    controls: [
      { name: 'compact', label: 'Compact', type: 'checkbox', default: true },
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '95'],
        ['numbered', true],
        ['compact-below', '600'],
        ...(values.compact ? ([['compact', true]] as const) : []),
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['compact', true],
    ]),
);
