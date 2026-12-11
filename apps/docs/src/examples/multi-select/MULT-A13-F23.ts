import {
  warMultiSelectExample,
  pointerOption,
  pointerDocument,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F23',
  'Robust gesture cancellation (pointercancel and lost capture)',
  'A pointercancel during drag-select restores the selection the drag began with.',
  [['drag-select', '']],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'];
      f.show();
    },
    actions: [
      [
        'Press Alpha',
        (f) => pointerOption(f, 'Alpha', 'pointerdown', { buttons: 1 }),
      ],
      [
        'Drag to Charlie',
        (f) => pointerOption(f, 'Charlie', 'pointermove', { buttons: 1 }),
      ],
      ['Cancel', (f) => pointerDocument(f, 'pointercancel')],
    ],
  },
);
