import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A12-F05',
  'Imperative Methods: scrollToItem and refresh',
  'scrollToItem reveals one option; refresh recomputes the list.',
  [],
  {
    options: Array.from({ length: 60 }, (_, i) => `Option ${i + 1}`),
    actions: [
      ['scrollToItem 45', (box) => box.scrollToItem('Option 45')],
      [
        'refresh()',
        (box) => {
          box.refresh();
        },
      ],
    ],
  },
);
