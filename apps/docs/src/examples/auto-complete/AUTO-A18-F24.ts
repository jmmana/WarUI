import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F24',
  'Locale negotiation and fallback chain',
  'getResolvedLocale returns the locale in use after falling back to a supported one.',
  [['locale', 'es-CO']],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
