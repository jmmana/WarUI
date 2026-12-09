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
  'COMB-A02-F11',
  'Multi-field filtering',
  'A predicate searches name, country and airport code. Try "japan" or "muc".',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
  ],
  {
    options: places,
    setup(box) {
      box.filterPredicate = (option, query) => {
        const place = option as (typeof places)[number];
        return `${place.name} ${place.country} ${place.code}`
          .toLowerCase()
          .includes(query.toLowerCase());
      };
    },
  },
);
