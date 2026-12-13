import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A25-F15',
  'Theme, high-contrast and forced-colors visual matrix',
  'contrastOf scores a foreground and background pair against WCAG.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.label = 'Fruit';
    },
    actions: [
      [
        'Black on white',
        (f) => ({ ratio: f.contrastOf([0, 0, 0], [255, 255, 255]) }),
      ],
      [
        'Grey on white',
        (f) => ({ ratio: f.contrastOf([150, 150, 150], [255, 255, 255]) }),
      ],
    ],
  },
);
