import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A18-F01',
  'Default message bundle and string overrides',
  'The texts of the field are plain attributes, so any i18n library can supply them (Spanish here).',
  [
    ['no-results-text', 'Sin resultados'],
    ['select-all', true],
    ['select-all-text', 'Seleccionar todo'],
    ['clear-all-text', 'Borrar todo'],
    ['placeholder', 'Elige países'],
  ],
);
