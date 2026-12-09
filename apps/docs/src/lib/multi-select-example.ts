import type { WarMultiSelect } from '@warlockcode/warui';
import { defineListboxExample } from './listbox-example.js';

export { countries } from './listbox-example.js';

/** Live example of one WarMultiSelect feature, with an event log and a theme switch. */
export const warMultiSelectExample = defineListboxExample<WarMultiSelect>({
  tag: 'war-multi-select',
  react: 'WarMultiSelect',
});
