import { type MessageCatalog } from './catalog.js';

export const spanish = {
  close: 'Cerrar',
  backToTop: 'Volver arriba',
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
  pinCode: 'Código de verificación',
  pinDigit: 'Dígito {n} de {total}',
  pinCharacter: 'Carácter {n} de {total}',
  pinReveal: 'Mostrar código',
  pinIncomplete: 'Introduce los {total} caracteres.',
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
