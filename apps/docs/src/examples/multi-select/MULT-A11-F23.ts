import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F23',
  'Responsive viewport and container resizing',
  'list-height resizes the window and the rendered rows refill it.',
  [
    ['virtual-scroll', true],
    ['measure-options', true],
  ],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 30000 },
        (_, i) => `Item ${String(i).padStart(6, '0')}`,
      );
    },
    actions: [
      [
        'Height 200',
        (f) => {
          f.listHeight = 200;
        },
      ],
      [
        'Height 480',
        (f) => {
          f.listHeight = 480;
        },
      ],
    ],
  },
);
