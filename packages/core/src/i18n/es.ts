import { type MessageCatalog } from './catalog.js';

export const spanish = {
  close: 'Cerrar',
  copy: 'Copiar',
  copied: 'Copiado',
  copyFailed: 'Error al copiar',
  copyDenied: 'Se denegó el permiso para usar el portapapeles',
  copyUnsupported: 'Copiar no es compatible aquí',
  copyEmpty: 'Nada que copiar',
  copyManual: 'Selecciona el texto y cópialo',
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
