import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A01-F03',
    title: 'Unknown total (cursor mode)',
    description:
      'Without a total, the pager relies on has-next and has-previous. No page numbers are invented.',
    expectedBehavior:
      'Next works while has-next is set; the page count never appears. Toggling end of data disables Next.',
    controls: [
      { name: 'end', label: 'End of data', type: 'checkbox', default: false },
    ],
    render(target, values) {
      dataPager(target, [
        ['cursor', 'c1'],
        ...(values.end ? [] : ([['has-next', true]] as const)),
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['cursor', 'c1'],
      ['has-next', true],
    ]),
);
