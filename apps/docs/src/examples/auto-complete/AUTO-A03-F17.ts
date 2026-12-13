import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F17',
  'Custom Filter Function',
  'filterFn replaces the built-in matching: here an option matches when it starts with the typed letter.',
  [],
  {
    setup: (field) => {
      field.filterFn = (option, query) =>
        option.label.toLowerCase().startsWith(query.trim().toLowerCase());
    },
  },
);
