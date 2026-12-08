import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A04-F06',
  'Option descriptions',
  'Secondary text appears under the label.',
  [
    ['text-field', 'name'],
    ['description-field', 'note'],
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
