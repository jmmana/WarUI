import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msSplitTags } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A18-F13',
  'Localized tag separators for free-text entry',
  'Pasted text splits on commas, semicolons and the Arabic and ideographic commas.',
  [['locale', 'es']],
  {
    actions: [['Split', (f) => msSplitTags('Rojo، Verde、Azul; Negro,Blanco')]],
  },
);
