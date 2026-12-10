import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msPseudoLocalize } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A18-F24',
  'Pseudo-localization preview',
  'Texts are accented and padded to reveal hard-coded or clipped strings.',
  [['locale', 'es']],
  {
    actions: [
      [
        'Pseudo',
        (f) =>
          ['Select all', 'No results', 'Clear all'].map((t) =>
            msPseudoLocalize(t),
          ),
      ],
    ],
  },
);
