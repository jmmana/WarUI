import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A07-F07',
  'Disabled Options and Wrap-Around Navigation',
  'Disabled options are skipped and no-wrap stops the arrows at both ends.',
  [['no-wrap', true]],
  {
    options: [
      { label: 'Free', value: 'free' },
      { label: 'Team (sold out)', value: 'team', disabled: true },
      { label: 'Business', value: 'business' },
    ],
    setup: (box) => {
      box.textField = 'label';
      box.valueField = 'value';
      box.disabledField = 'disabled';
    },
  },
);
