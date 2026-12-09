import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A10-F11',
  'Custom loading indicator',
  'A slot replaces the loading indicator.',
  [['loading', true]],
  {
    setup: (box) => {
      const spin = box.ownerDocument.createElement('span');
      spin.slot = 'loading';
      spin.textContent = '⏳';
      box.append(spin);
    },
  },
);
