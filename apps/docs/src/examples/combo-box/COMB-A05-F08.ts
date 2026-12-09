import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A05-F08',
  'Summary text mode',
  'Only a summary of the selection is shown.',
  [
    ['multiple', true],
    ['chip-layout', 'summary'],
    ['summary-text', '{count} countries chosen'],
  ],
  {
    setup: (box) => {
      box.values = ['Canada', 'Japan', 'Mexico'];
    },
  },
);
