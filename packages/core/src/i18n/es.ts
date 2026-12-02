import { type MessageCatalog } from './catalog.js';

export const spanish = {
  close: 'Cerrar',
  copy: 'Copiar',
  copied: 'Copiado',
  copyFailed: 'Error al copiar',
  backToTop: 'Volver arriba',
  moreActions: 'Más acciones',
  backToBottom: 'Ir al final',
  readingProgress: '{percent}% leído',
  loading: 'Cargando',
  remove: 'Quitar',
  more: '+{n} más',
  empty: 'Sin resultados',
  externalLink: 'enlace externo',
  statusActive: 'activo',
  statusSuccess: 'correcto',
  statusPending: 'pendiente',
  statusWarning: 'advertencia',
  statusFailed: 'fallido',
  statusError: 'error',
  statusInfo: 'información',
  statusInactive: 'inactivo',
  items: {
    type: 'plural',
    argument: 'count',
    variants: { one: '# elemento', other: '# elementos' },
  },
  selected: {
    type: 'plural',
    argument: 'count',
    variants: {
      one: '# elemento seleccionado',
      other: '# elementos seleccionados',
    },
  },
} satisfies MessageCatalog;
