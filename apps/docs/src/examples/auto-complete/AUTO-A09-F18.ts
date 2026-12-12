import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F18',
  'Completion Matcher Strategies',
  'completionMatcher can complete from a custom rule: here the first country containing the text starts with it after a space.',
  [['autofill', 'inline']],
  {
    setup: (f) => {
      f.options = countries;
      f.completionMatcher = (typed, labels) =>
        labels.find((l) => l.toLowerCase().startsWith(typed.toLowerCase()));
    },
  },
);
