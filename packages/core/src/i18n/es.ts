import { type MessageCatalog } from './catalog.js';

export const spanish = {
  close: 'Cerrar',
  copy: 'Copiar',
  copied: 'Copiado',
  copyFailed: 'Error al copiar',
  loading: 'Cargando',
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
