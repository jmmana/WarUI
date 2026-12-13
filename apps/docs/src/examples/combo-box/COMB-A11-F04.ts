import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { tickets } from '../../lib/combo-data.js';

export default warComboBoxExample(
  'COMB-A11-F04',
  'Height Estimator Function for Variable Rows',
  'estimateItemHeight predicts each row from its data, so the scrollbar is accurate and scrollToIndex lands on the right row before anything is measured.',
  [
    ['virtual-scroll', true],
    ['text-field', 'name'],
  ],
  {
    options: tickets(100_000),
    setup: (box) => {
      box.estimateItemHeight = (item) =>
        (item as { kind: string }).kind === 'preview' ? 96 : 32;
    },
    actions: [
      [
        'scrollToIndex(50000)',
        (box) => ({
          scrolled: box.scrollToIndex(50_000),
          estimatedTotal: box.virtualHeight,
        }),
      ],
    ],
  },
);
