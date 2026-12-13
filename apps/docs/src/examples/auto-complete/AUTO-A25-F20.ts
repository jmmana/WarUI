import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import {
  autoCompleteRunLocalSmokeTest,
  autoCompleteSupportMatrix,
} from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A25-F20',
  'Cross-browser support matrix',
  'The supported engines and a local smoke test of the platform APIs.',
  [],
  {
    actions: [
      ['Support matrix', () => autoCompleteSupportMatrix],
      ['Local smoke test', () => autoCompleteRunLocalSmokeTest()],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
