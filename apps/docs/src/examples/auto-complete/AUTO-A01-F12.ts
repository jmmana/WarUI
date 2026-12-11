import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F12',
  'Custom value equality comparator',
  "compareWith treats 'germany' and 'Germany' as the same, so the field stays pristine.",
  [['value', 'germany']],
  {
    options: countries,
    setup: (f) => {
      f.compareWith = (a, b) =>
        String(a).toLowerCase() === String(b).toLowerCase();
    },
    actions: [['Read dirty', (f) => ({ dirty: f.dirty })]],
  },
);
