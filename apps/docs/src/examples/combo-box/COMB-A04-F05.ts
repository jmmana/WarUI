import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A04-F05',
  'Read-Only (Locked) Options',
  'Locked rows stay readable and focusable but cannot be chosen.',
  [['readonly-field', 'locked']],
  {
    options: [{ label: 'Starter' }, { label: 'Legacy plan', locked: true }],
    setup: (box) => {
      box.textField = 'label';
    },
  },
);
