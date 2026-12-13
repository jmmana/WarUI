import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F22',
  'Large option lists on mobile: virtualization and momentum scrolling',
  'virtual-scroll keeps 10,000 options light for touch scrolling.',
  [
    ['virtual-scroll', true],
    ['panel-variant', 'fullscreen'],
  ],
  {
    setup: (f) => {
      f.options = Array.from({ length: 10000 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Open',
        (f) => {
          f.show();
        },
      ],
    ],
  },
);
