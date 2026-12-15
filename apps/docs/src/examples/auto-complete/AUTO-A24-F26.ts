import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A24-F26',
  'Security configuration audit and dev warnings',
  'securityReport() lists risky combinations and fires war-security-warning.',
  [['sensitive', true]],
  {
    actions: [['securityReport', async (f) => await f.securityReport()]],
    setup: (f) => {
      f.options = countries;
      f.recentSearches = {};
    },
  },
);
