import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { cities, people, produce } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F08',
  'Multi-Field Search',
  'The list searches the label and the description: "logician" finds Alan Turing.',
  [
    ['text-field', 'name'],
    ['value-field', 'id'],
    ['description-field', 'role'],
  ],
  {
    options: people,
    setup: (field) => {
      field.searchFields = ['label', 'description'];
    },
  },
);
