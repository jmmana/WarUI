import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A02-F07',
    title: 'Simple previous and next pager',
    description: 'Two buttons and a label, suited to cursor paging.',
    expectedBehavior: 'Next works while has-next is set; no totals are shown.',
    controls: [
      { name: 'end', label: 'End of data', type: 'checkbox', default: false },
    ],
    render(target, values) {
      dataPager(target, [
        ['variant', 'simple'],
        ['cursor', 'c1'],
        ...(values.end ? [] : ([['has-next', true]] as const)),
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['variant', 'simple'],
      ['has-next', true],
    ]),
);
