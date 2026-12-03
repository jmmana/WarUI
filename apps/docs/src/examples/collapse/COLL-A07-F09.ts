import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A07-F09',
  'Currency and unit localisation',
  'The value shows the right symbol, placement and unit names; the spoken form uses full names.',
  {
    name: 'currency',
    label: 'Currency (empty shows the unit)',
    type: 'text',
    default: 'EUR',
  },
  {
    amount: '1234.5',
    unit: 'kilometer',
    'unit-system': 'imperial',
    'format-locale': 'de-DE',
  },
  (panel, value) => {
    panel.currency = String(value).toUpperCase();
  },
);
