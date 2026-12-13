import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F17',
  'Orientation change resilience',
  'rotate keeps the selection and emits war-orientation-change.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 8 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 1'];
    },
    actions: [
      [
        'Rotate to landscape',
        (f) => {
          f.rotate(800, 400);
          return { value: f.value, mobile: f.isMobileMode() };
        },
      ],
      [
        'Rotate to portrait',
        (f) => {
          f.rotate(400, 800);
          return { value: f.value };
        },
      ],
    ],
  },
);
