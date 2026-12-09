import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F02',
  'Pluggable message catalog',
  'A catalog holds the messages of several locales.',
  [['locale', 'es']],
  {
    setup: (box) => {
      box.catalog = {
        es: {
          required: 'Campo obligatorio.',
          noResults: 'Sin resultados',
          clear: 'Borrar',
          toggle: 'Mostrar opciones',
          selected: '{label} seleccionado',
          removed: '{label} quitado',
          remove: 'Quitar {label}',
          selectAll: 'Seleccionar todo',
          deselectAll: 'Quitar todo',
          summary: '{count} elegidos',
          more: '+{count} más',
          selectedList: 'Valores elegidos',
          loading: 'Cargando…',
          error: 'No se pudo cargar',
          create: 'Crear "{text}"',
          results: { one: '{count} resultado', other: '{count} resultados' },
        },
        fr: { noResults: 'Aucun résultat', clear: 'Effacer' },
      };
      box.locale = 'es';
    },
  },
);
