// Texts of the opt-in API of property-grid.
export const en = {
  propertyGridLayoutReset: 'Layout reset',
  propertyGridChangeCancelled: 'Change cancelled',
  propertyGridUpdated: {
    type: 'plural' as const,
    argument: 'count',
    variants: { one: '# property updated', other: '# properties updated' },
  },
};

export const es = {
  propertyGridLayoutReset: 'Disposición restablecida',
  propertyGridChangeCancelled: 'Cambio cancelado',
  propertyGridUpdated: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: '# propiedad actualizada',
      other: '# propiedades actualizadas',
    },
  },
};
