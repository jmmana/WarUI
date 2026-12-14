import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteWarningCatalog } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A26-F10',
  'Warning code catalog with live triggers',
  'Every warning code with its severity and message.',
  [],
  {
    actions: [['Catalog', () => autoCompleteWarningCatalog()]],
    setup: (f) => {
      f.options = countries;
    },
  },
);
