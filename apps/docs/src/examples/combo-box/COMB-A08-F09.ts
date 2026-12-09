import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A08-F09',
  'Custom Synchronous Validators',
  'A synchronous validator refuses Japan.',
  [['validate-on', 'change']],
  {
    setup: (box) => {
      box.validator = (value) =>
        value === 'Japan' ? 'We do not ship to Japan yet.' : null;
    },
  },
);
