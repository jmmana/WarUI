import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F20',
  'Responsive trigger text and placeholder',
  'compact-placeholder replaces the placeholder under compact-threshold width.',
  [
    ['placeholder', 'Choose several options from the list'],
    ['compact-placeholder', 'Choose'],
    ['compact-threshold', '300'],
  ],
  {
    setup: (f) => {
      f.options = Array.from({ length: 8 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Narrow',
        (f) => {
          f.updateViewport(200);
        },
      ],
      [
        'Wide',
        (f) => {
          f.updateViewport(800);
        },
      ],
    ],
  },
);
