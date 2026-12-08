import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A04-F01',
  'Option groups',
  'Options appear under the heading of their area.',
  [
    ['text-field', 'name'],
    ['group-by', 'area'],
  ],
  {
    options: [
      { name: 'Bogotá', area: 'Americas' },
      { name: 'Lima', area: 'Americas' },
      { name: 'Berlin', area: 'Europe' },
      { name: 'Rome', area: 'Europe', closed: true, note: 'Closed' },
    ],
  },
);
