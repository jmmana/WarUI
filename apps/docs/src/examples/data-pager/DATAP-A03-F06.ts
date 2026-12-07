import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A03-F06',
    title: 'Empty and no-results state',
    description:
      'With nothing to page, the controls hide and slotted content shows.',
    expectedBehavior:
      'Setting the total to 0 shows the slotted message and no buttons.',
    controls: [
      {
        name: 'total',
        label: 'Total items',
        type: 'number',
        default: 0,
        min: 0,
        max: 500,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', String(values.total)],
        ['empty-content', true],
      ]);
      const note = target.ownerDocument.createElement('em');
      note.slot = 'empty';
      note.textContent = 'No results match your search.';
      pager.append(note);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '0'],
      ['empty-content', true],
    ]),
);
