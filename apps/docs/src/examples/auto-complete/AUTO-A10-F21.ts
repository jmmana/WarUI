import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F21',
  'Intercepting keys with a cancellable keydown hook',
  'beforeKeyAction vetoes PageDown; war-before-key-action is logged.',
  [],
  {
    setup: (f) => {
      f.options = countries;
      f.beforeKeyAction = ({ action }) => action !== 'pageNext';
    },
  },
);
