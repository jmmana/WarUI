import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import {
  autoCompleteCreateMockSource,
  autoCompleteRunSourceContract,
} from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A25-F22',
  'Custom data-source contract test kit',
  'Runs the shape, order and abort checks against a custom source.',
  [],
  {
    actions: [
      [
        'Run contract',
        () =>
          autoCompleteRunSourceContract(autoCompleteCreateMockSource(['a'])),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
