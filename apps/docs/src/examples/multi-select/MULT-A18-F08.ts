import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msCollate } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A18-F08',
  'Locale-aware option sorting with collation',
  'Options sort with the locale collation, so accents and numbers order naturally.',
  [['locale', 'es']],
  {
    actions: [
      [
        'Sort es',
        (f) =>
          msCollate(
            ['Zebra', 'Árbol', 'Ñandú', 'Oso', 'item 10', 'item 2'],
            'es',
          ),
      ],
      ['Sort sv', (f) => msCollate(['Zebra', 'Ärlig', 'Ångest', 'Oro'], 'sv')],
    ],
  },
);
