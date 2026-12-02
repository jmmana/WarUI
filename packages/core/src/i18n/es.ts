import { type MessageCatalog } from './catalog.js';

export const spanish = {
  close: 'Cerrar',
  loading: 'Cargando',
  remove: 'Quitar',
  more: '+{n} más',
  empty: 'Sin resultados',
  selected: {
    type: 'plural',
    argument: 'count',
    variants: {
      one: '# elemento seleccionado',
      other: '# elementos seleccionados',
    },
  },
} satisfies MessageCatalog;
