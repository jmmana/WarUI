import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F05',
  'Pluralized count messages',
  'The result count uses the plural form of the locale.',
  [],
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
    actions: [
      [
        'Announcement',
        (box) => {
          box.show();
          return box.shadowRoot?.querySelector('[part=status]')?.textContent;
        },
      ],
    ],
  },
);
