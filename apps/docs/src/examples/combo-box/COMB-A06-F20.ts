import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A06-F20',
  'Virtual Keyboard Awareness',
  'On narrow screens the bottom sheet is sized from the visual viewport, so the on-screen keyboard does not cover it.',
  [
    ['mobile-mode', 'sheet'],
    ['mobile-breakpoint', '100000'],
  ],
  { options: Array.from({ length: 60 }, (_, i) => `Option ${i + 1}`) },
);
