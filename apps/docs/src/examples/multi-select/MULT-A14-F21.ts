import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A14-F21',
  'Zoom, reflow and text spacing resilience',
  'Tags wrap, labels break anywhere and the control has only a minimum height, so zoom and text spacing never clip it.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry'];
      f.value = ['Apple', 'Banana', 'Cherry'];
    },
    actions: [
      [
        'Add long tag',
        (f) => ({
          added:
            ((f.options = [
              'A very long tag label that has to wrap at narrow widths',
              ...(f.options as string[]),
            ]),
            f.select(
              'A very long tag label that has to wrap at narrow widths',
            )),
        }),
      ],
    ],
  },
);
