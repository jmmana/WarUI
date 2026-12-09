import { warComboBoxExample } from '../../lib/combo-box-example.js';

const places = [
  { id: 1, name: 'Bogotá', country: 'Colombia', code: 'BOG' },
  { id: 2, name: 'Medellín', country: 'Colombia', code: 'MDE' },
  { id: 3, name: 'Berlin', country: 'Germany', code: 'BER' },
  { id: 4, name: 'Munich', country: 'Germany', code: 'MUC' },
  { id: 5, name: 'Osaka', country: 'Japan', code: 'KIX' },
  { id: 6, name: 'Tokyo', country: 'Japan', code: 'HND' },
];

export default warComboBoxExample(
  'COMB-A07-F13',
  'Grouped Options with Accessible Group Labels',
  'Each country is a group with its own accessible label. Open the list and arrow through it.',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
    ['group-by', 'country'],
  ],
  { options: places },
);
