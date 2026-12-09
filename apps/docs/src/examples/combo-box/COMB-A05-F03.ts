import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A05-F03',
  'Backspace removal behaviour',
  'With an empty input, Backspace removes the last chip; set backspace to highlight to focus it first.',
  [['multiple', true]],
  {
    setup: (box) => {
      box.values = ['Canada', 'Japan', 'Mexico'];
    },
    actions: [
      [
        'Highlight first',
        (box) => {
          box.backspace = 'highlight';
          return { backspace: box.backspace };
        },
      ],
    ],
  },
);
