import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F01',
  'Responsive mode detection and breakpoint configuration',
  'updateViewport flips the mobile mode at mobile-breakpoint and emits war-mobile-mode-change.',
  [['mobile-breakpoint', '640']],
  {
    setup: (f) => {
      f.options = Array.from({ length: 8 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Width 500',
        (f) => {
          f.updateViewport(500);
          return { mobile: f.isMobileMode() };
        },
      ],
      [
        'Width 900',
        (f) => {
          f.updateViewport(900);
          return { mobile: f.isMobileMode() };
        },
      ],
    ],
  },
);
