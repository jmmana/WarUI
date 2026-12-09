import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F03',
  'Runtime locale switching with fallback chain',
  'Switch the locale at runtime; es-MX falls back to es and then to English.',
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
    actions: ['es-MX', 'fr', 'en'].map(
      (v) =>
        [
          v,
          (box) => {
            box.locale = v as never;
            return { locale: v };
          },
        ] as const,
    ),
  },
);
