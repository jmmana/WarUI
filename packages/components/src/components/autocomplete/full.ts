/** `war-autocomplete` with every optional feature loaded up front. */
import './autocomplete-feature-all.js';
import { WarAutocomplete as Component } from './war-autocomplete.js';

// Declared here, not re-exported: a bundler that skips a plain re-export module
// must still run this one, and with it the imports above.
export const WarAutocomplete = Component;
export type WarAutocomplete = Component;
