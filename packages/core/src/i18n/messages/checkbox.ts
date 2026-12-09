export const en = {
  checkboxLabel: 'Checkbox',
  checkboxChecked: 'Checked',
  checkboxUnchecked: 'Not checked',
  checkboxIndeterminate: 'Partially checked',
  checkboxRequired: 'This checkbox is required.',
  checkboxGroupMax: {
    type: 'plural',
    argument: 'count',
    variants: {
      one: 'The maximum of # selection has been reached.',
      other: 'The maximum of # selections has been reached.',
    },
  },
  checkboxGroupMin: {
    type: 'plural',
    argument: 'count',
    variants: {
      one: 'Select a minimum of # required option.',
      other: 'Select a minimum of # required options.',
    },
  },
  checkboxGroupSelected: {
    type: 'plural',
    argument: 'count',
    variants: { one: '# option selected', other: '# options selected' },
  },
} as const;

export const es = {
  checkboxLabel: 'Casilla de verificación',
  checkboxChecked: 'Marcada',
  checkboxUnchecked: 'Sin marcar',
  checkboxIndeterminate: 'Marcada parcialmente',
  checkboxRequired: 'Esta casilla de verificación es obligatoria.',
  checkboxGroupMax: {
    type: 'plural',
    argument: 'count',
    variants: {
      one: 'Se alcanzó el máximo de # selección.',
      other: 'Se alcanzó el máximo de # selecciones.',
    },
  },
  checkboxGroupMin: {
    type: 'plural',
    argument: 'count',
    variants: {
      one: 'Selecciona un mínimo de # opción.',
      other: 'Selecciona un mínimo de # opciones.',
    },
  },
  checkboxGroupSelected: {
    type: 'plural',
    argument: 'count',
    variants: {
      one: '# opción seleccionada',
      other: '# opciones seleccionadas',
    },
  },
} as const;
