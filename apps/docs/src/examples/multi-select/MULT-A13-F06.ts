import {
  warMultiSelectExample,
  pointerOption,
  pointerDocument,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F06',
  'Drag-to-select across options (paint selection)',
  'With drag-select, pressing an option and dragging applies its toggle result to every option crossed.',
  [['drag-select', '']],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'];
      f.show();
    },
    actions: [
      [
        'Press Bravo',
        (f) => pointerOption(f, 'Bravo', 'pointerdown', { buttons: 1 }),
      ],
      [
        'Drag to Delta',
        (f) => pointerOption(f, 'Delta', 'pointermove', { buttons: 1 }),
      ],
      [
        'Drag back to Charlie',
        (f) => pointerOption(f, 'Charlie', 'pointermove', { buttons: 1 }),
      ],
      ['Release', (f) => pointerDocument(f, 'pointerup')],
    ],
  },
);
