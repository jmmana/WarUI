import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F02',
  'Message overrides and external i18n integration',
  'The empty, loading and error texts are plain attributes, so any i18n library can supply them (Spanish here).',
  [
    ['no-results-text', 'Sin resultados'],
    ['loading-text', 'Cargando…'],
    ['error-text', 'No se pudieron cargar los resultados'],
    ['placeholder', 'Elige un país'],
  ],
);
