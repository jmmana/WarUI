import {
  warMultiSelectExample,
  pointerOption,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F22',
  'Pointer type awareness (mouse, pen, touch)',
  'Hover and drag-select follow mouse and pen; touch uses slop and long-press. pointerType reports the latest.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'];
      f.show();
    },
    actions: [
      [
        'Touch move',
        (f) =>
          pointerOption(f, 'Bravo', 'pointermove', {
            pointerType: 'touch',
            clientX: 1,
            clientY: 1,
          }).then(() => ({ pointerType: f.pointerType })),
      ],
      [
        'Pen move',
        (f) =>
          pointerOption(f, 'Charlie', 'pointermove', {
            pointerType: 'pen',
            clientX: 2,
            clientY: 2,
          }).then((s) => ({ pointerType: f.pointerType, active: s.active })),
      ],
    ],
  },
);
