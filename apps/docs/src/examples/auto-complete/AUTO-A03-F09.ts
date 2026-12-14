import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { cities, people, produce } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F09',
  'Field Weights',
  'A match in the label counts three times a match in the description, so name matches rank first.',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
    ['description-field', 'role'],
  ],
  {
    options: people,
    setup: (field) => {
      field.searchFields = ['label', 'description'];
      field.fieldWeights = [3, 1];
    },
  },
);
