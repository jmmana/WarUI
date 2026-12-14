import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msCollateGroups } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A18-F21',
  'Localized and collated option groups',
  'Group headings and the options in them are ordered by the locale collation.',
  [['locale', 'es']],
  {
    actions: [
      [
        'Groups es',
        (f) =>
          msCollateGroups(
            { Óptica: ['Lente', 'Ángulo'], África: ['Níger', 'Mali'] },
            'es',
          ),
      ],
    ],
  },
);
