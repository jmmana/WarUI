// Texts that several components read, such as Close, Loading or the item count.
// Components that use `Messages` fall back to the English ones.
export const en = {
  close: 'Close',
  copy: 'Copy',
  copied: 'Copied',
  confirmYes: 'Confirm',
  confirmNo: 'Cancel',
  loading: 'Loading',
  remove: 'Remove',
  more: '+{n} more',
  empty: 'No results',
  moved: 'Moved',
  items: {
    type: 'plural',
    argument: 'count',
    variants: { one: '# item', other: '# items' },
  },
  selected: {
    type: 'plural',
    argument: 'count',
    variants: { one: '# item selected', other: '# items selected' },
  },
  pagerPrevious: 'Previous page',
  pagerNext: 'Next page',
  pagerPage: 'Page {page} of {count}',
} as const;

export const es = {
  close: 'Cerrar',
  copy: 'Copiar',
  copied: 'Copiado',
  confirmYes: 'Confirmar',
  confirmNo: 'Cancelar',
  loading: 'Cargando',
  remove: 'Quitar',
  more: '+{n} más',
  empty: 'Sin resultados',
  moved: 'Movido',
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
  pagerPrevious: 'Página anterior',
  pagerNext: 'Página siguiente',
  pagerPage: 'Página {page} de {count}',
} as const;
