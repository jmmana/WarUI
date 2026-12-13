import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F23',
  'Zoom and text scaling resilience',
  'The breakpoint reads the container width, so zoom moves the field into mobile mode.',
  [['breakpoint-source', 'container']],
  {
    setup: (f) => {
      f.options = Array.from({ length: 8 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        '400% zoom',
        (f) => {
          f.updateViewport(320);
          return { mobile: f.isMobileMode() };
        },
      ],
    ],
  },
);
