import {
  warMultiSelectExample,
  pointerOption,
  pointerDocument,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F10',
  'Long-press to enter selection mode on touch',
  'With long-press-select a touch tap picks one option and closes; a long-press starts multi-selection.',
  [
    ['long-press-select', ''],
    ['long-press-ms', '300'],
  ],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'];
      f.show();
    },
    actions: [
      [
        'Long-press Alpha',
        (f) =>
          pointerOption(f, 'Alpha', 'pointerdown', { pointerType: 'touch' })
            .then(() => new Promise((r) => setTimeout(r, 400)))
            .then(() => pointerDocument(f, 'pointerup')),
      ],
      [
        'Tap Charlie',
        (f) =>
          pointerOption(f, 'Charlie', 'pointerdown', {
            pointerType: 'touch',
          }).then(() => pointerOption(f, 'Charlie', 'click')),
      ],
    ],
  },
);
