import {
  warMultiSelectExample,
  pointerOption,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F21',
  'Hover-driven active option without scroll jitter',
  'Moving the pointer highlights an option; scrolling under a still pointer does not change it.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'];
      f.show();
    },
    actions: [
      [
        'Move over Charlie',
        (f) =>
          pointerOption(f, 'Charlie', 'pointermove', {
            clientX: 5,
            clientY: 5,
          }),
      ],
      [
        'Scroll under the pointer',
        (f) =>
          pointerOption(f, 'Delta', 'pointermove', { clientX: 5, clientY: 5 }),
      ],
    ],
  },
);
