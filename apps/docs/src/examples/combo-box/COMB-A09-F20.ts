import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F20',
  'Localized async loading and error states',
  'The loading and error messages of remote data are translated.',
  [],
  {
    options: [],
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
      box.dataSource = async ({ query }) => {
        await new Promise((done) => setTimeout(done, 700));
        if (query.includes('x')) throw new Error('offline');
        return countries.filter((n) =>
          n.toLowerCase().includes(query.toLowerCase()),
        );
      };
    },
  },
);
