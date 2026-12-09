import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F13',
  'RTL layout and icon mirroring',
  'In a right-to-left context the field, button and list mirror themselves.',
  [
    ['dir', 'rtl'],
    ['label', 'البلد'],
  ],
  { options: ['مصر', 'المغرب', 'الأردن'] },
);
