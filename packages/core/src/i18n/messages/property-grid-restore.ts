// Texts of putting a property of property-grid back.
export const en = {
  propertyGridUsingDefault: 'using default',
  propertyGridExplicit: 'set',
  propertyGridNow: 'now {value}',
  propertyGridOnObjects: 'modified on {count} of {total} objects',
  propertyGridSummary: 'Pending changes',
  propertyGridReview: 'Review changes ({count})',
  propertyGridNoChanges: 'No changes',
  propertyGridPreviously: 'previously {value}',
  propertyGridKept: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: '# property kept',
      other: '# properties kept',
    },
  },
  propertyGridContains: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: 'contains # modified property',
      other: 'contains # modified properties',
    },
  },
  propertyGridModifiedCount: {
    type: 'plural' as const,
    argument: 'count',
    variants: { one: '# modified', other: '# modified' },
  },
  propertyGridResetCategory: 'Reset {name}',
  propertyGridResetConfirm: {
    type: 'plural' as const,
    argument: 'count',
    variants: { one: 'Reset # property?', other: 'Reset # properties?' },
  },
  propertyGridResetDone: {
    type: 'plural' as const,
    argument: 'count',
    variants: { one: '# property reset', other: '# properties reset' },
  },
  propertyGridFiltered: {
    type: 'plural' as const,
    argument: 'count',
    variants: { one: '# property shown', other: '# properties shown' },
  },
  propertyGridNoneModified: 'No property is changed',
  propertyGridShowModified: 'Show changed only',
  propertyGridRevert: 'Revert {name} to original value',
  propertyGridSourceConflicts: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: '# conflict with the source',
      other: '# conflicts with the source',
    },
  },
  propertyGridSourceConflict: 'Conflict: changed in the source to {value}',
  propertyGridKeepMine: 'Keep mine ({value})',
  propertyGridTakeTheirs: 'Take theirs ({value})',
  propertyGridRestored: '{name} is back to its original value',
  propertyGridGuardQuestion: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: '# property has unsaved changes. Save it first?',
      other: '# properties have unsaved changes. Save them first?',
    },
  },
  propertyGridGuardSave: 'Save',
  propertyGridGuardDiscard: 'Discard',
  propertyGridGuardCancel: 'Cancel',
};

export const es = {
  propertyGridUsingDefault: 'usa el predeterminado',
  propertyGridExplicit: 'definida',
  propertyGridNow: 'ahora {value}',
  propertyGridOnObjects: 'modificada en {count} de {total} objetos',
  propertyGridSummary: 'Cambios pendientes',
  propertyGridReview: 'Revisar cambios ({count})',
  propertyGridNoChanges: 'Sin cambios',
  propertyGridPreviously: 'antes {value}',
  propertyGridKept: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: '# propiedad conservada',
      other: '# propiedades conservadas',
    },
  },
  propertyGridContains: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: 'contiene # propiedad modificada',
      other: 'contiene # propiedades modificadas',
    },
  },
  propertyGridModifiedCount: {
    type: 'plural' as const,
    argument: 'count',
    variants: { one: '# modificada', other: '# modificadas' },
  },
  propertyGridResetCategory: 'Restablecer {name}',
  propertyGridResetConfirm: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: '¿Restablecer # propiedad?',
      other: '¿Restablecer # propiedades?',
    },
  },
  propertyGridResetDone: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: '# propiedad restablecida',
      other: '# propiedades restablecidas',
    },
  },
  propertyGridFiltered: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: '# propiedad a la vista',
      other: '# propiedades a la vista',
    },
  },
  propertyGridNoneModified: 'No hay propiedades cambiadas',
  propertyGridShowModified: 'Ver solo lo cambiado',
  propertyGridRevert: 'Revertir {name} al valor original',
  propertyGridSourceConflicts: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: '# conflicto con el origen',
      other: '# conflictos con el origen',
    },
  },
  propertyGridSourceConflict: 'Conflicto: en el origen cambió a {value}',
  propertyGridKeepMine: 'Conservar lo mío ({value})',
  propertyGridTakeTheirs: 'Tomar lo del origen ({value})',
  propertyGridRestored: '{name} volvió a su valor original',
  propertyGridGuardQuestion: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: '# propiedad tiene cambios sin guardar. ¿Guardarla antes?',
      other: '# propiedades tienen cambios sin guardar. ¿Guardarlas antes?',
    },
  },
  propertyGridGuardSave: 'Guardar',
  propertyGridGuardDiscard: 'Descartar',
  propertyGridGuardCancel: 'Cancelar',
};
