import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F22',
  'Localized adornment labels',
  'clearButtonLabel, toggleButtonLabel and loadingText set the adornment names.',
  [
    ['clearable', true],
    ['clearButtonLabel', 'Borrar'],
    ['toggleButtonLabel', 'Mostrar sugerencias'],
    ['loadingText', 'Cargando…'],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
