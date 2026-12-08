import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A05-F08',
    title: 'Tooltips and hover content',
    description:
      'Range details appear on hover and focus and close with Escape.',
    expectedBehavior: 'Details appear on focus and hover.',
    controls: [
      {
        name: 'focus',
        label: 'Show on focus',
        type: 'checkbox',
        default: true,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['tooltip', true],
      ]);
      pager.showOnFocus = Boolean(values.focus);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['tooltip', true],
    ]),
);
