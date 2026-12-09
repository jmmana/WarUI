import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A02-F10',
    title: 'Segmented and button styles',
    description:
      'Buttons as joined segments, ghost or outlined; the style is a property.',
    expectedBehavior:
      'Changing the style restyles the buttons without changing behaviour.',
    controls: [
      choice('appearance', 'Appearance', 'outlined', [
        'outlined',
        'ghost',
        'segmented',
      ]),
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '95'],
        ['numbered', true],
        ['appearance', String(values.appearance)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['numbered', true],
      ['appearance', 'segmented'],
    ]),
);
