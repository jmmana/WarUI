import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A01-F11',
  'Controlled multiple selection',
  'The application sets values; the buttons replace the selection and every user change is reported by war-change.',
  [['multiple', true]],
  {
    setup: (box) => {
      box.values = ['Canada', 'Japan', 'Mexico'];
    },
    actions: [
      [
        'Nordic set',
        (box) => {
          box.values = ['Austria', 'Germany'];
          return box.values;
        },
      ],
      [
        'Empty',
        (box) => {
          box.values = [];
          return box.values;
        },
      ],
    ],
  },
);
