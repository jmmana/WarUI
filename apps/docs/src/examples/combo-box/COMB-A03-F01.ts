import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F01',
  'Static array of objects',
  'Options are objects read through text-field and value-field.',
  [
    ['text-field', 'name'],
    ['value-field', 'code'],
  ],
  {
    options: [
      { name: 'Germany', code: 'DE' },
      { name: 'Japan', code: 'JP' },
    ],
  },
);
