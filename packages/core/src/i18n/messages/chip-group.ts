export const en = {
  chipGroupMore: 'Show more',
  chipGroupLess: 'Show less',
  chipGroupLoading: 'Loading',
  chipGroupScrollStart: 'Scroll back',
  chipGroupScrollEnd: 'Scroll forward',
  chipGroupClear: 'Clear all',
  chipGroupActiveCount: '{count} active',
} as const;

export const es = {
  chipGroupMore: 'Ver más',
  chipGroupLess: 'Ver menos',
  chipGroupLoading: 'Cargando',
  chipGroupScrollStart: 'Desplazar hacia atrás',
  chipGroupScrollEnd: 'Desplazar hacia delante',
  chipGroupClear: 'Borrar todo',
  chipGroupActiveCount: {
    type: 'plural' as const,
    argument: 'count',
    variants: { one: '# activo', other: '# activos' },
  },
} as const;
