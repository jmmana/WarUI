import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A02-F10',
  'Header and footer areas',
  'Header and footer stay while the items scroll.',
  {
    attributes: [['max-height', '220']],
    setup: ({ drop, el }) => {
      drop.items = Array.from({ length: 30 }, (_, i) => ({
        id: `row-${i}`,
        label: `Row ${i + 1}`,
      }));
      drop.append(
        el('b', 'Choose a row', { slot: 'header' }),
        el('small', '30 rows', { slot: 'footer' }),
      );
    },
    code: "drop.items = Array.from({ length: 30 }, (_, i) => ({ id: `row-${i}`, label: `Row ${i + 1}` }));\ndrop.append(el('b', 'Choose a row', { slot: 'header' }), el('small', '30 rows', { slot: 'footer' }));",
  },
);
