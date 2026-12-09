import type { WarAutocomplete } from '@warlockcode/warui';
import { defineListboxExample } from './listbox-example.js';

export { countries } from './listbox-example.js';

/** Live example of one WarAutocomplete feature, with an event log and a theme switch. */
export const warAutocompleteExample = defineListboxExample<WarAutocomplete>({
  tag: 'war-autocomplete',
  react: 'WarAutocomplete',
});
