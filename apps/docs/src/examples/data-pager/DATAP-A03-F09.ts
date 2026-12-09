import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A03-F09',
    title: 'Selected items across pages',
    description:
      'Shows how many items are selected across pages with a clear action.',
    expectedBehavior:
      'The count comes from the host; Clear selection resets it.',
    controls: [
      {
        name: 'selected',
        label: 'Selected',
        type: 'number',
        default: 12,
        min: 0,
        max: 500,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '243'],
        ['selected-count', String(values.selected)],
      ]);
      pager.addEventListener('war-selection-clear', () => {
        pager.selectedCount = 0;
      });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '243'],
      ['selected-count', '12'],
    ]),
);
