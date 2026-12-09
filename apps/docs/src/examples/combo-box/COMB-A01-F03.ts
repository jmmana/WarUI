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
  'COMB-A01-F03',
  'Primitive and object option values',
  'Options can be objects: value-field picks the value (a number here) and text-field the label. Pick a city to see the value in the log.',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
  ],
  { options: places },
);
