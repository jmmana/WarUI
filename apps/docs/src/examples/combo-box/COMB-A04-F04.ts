import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A04-F04',
  'Disabled options',
  'Rome is shown but cannot be chosen.',
  [
    ['text-field', 'name'],
    ['disabled-field', 'closed'],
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
