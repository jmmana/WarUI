export const en = {
  dividerAction: 'Action',
  dividerActionActivated: '{action} activated.',
  dividerExpanded: '{name} expanded.',
  dividerCollapsed: '{name} collapsed.',
  dividerNoChanges: 'No changes.',
  dividerMoreChanges: {
    type: 'plural',
    argument: 'count',
    variants: { one: 'and # more', other: 'and # more changes' },
  },
  dividerLocaleChanged: 'Language changed to {language}.',
} as const;

export const es = {
  dividerAction: 'Acción',
  dividerActionActivated: '{action} activada.',
  dividerExpanded: '{name} expandido.',
  dividerCollapsed: '{name} contraído.',
  dividerNoChanges: 'Sin cambios.',
  dividerMoreChanges: {
    type: 'plural',
    argument: 'count',
    variants: { one: 'y # cambio más', other: 'y # cambios más' },
  },
  dividerLocaleChanged: 'Idioma cambiado a {language}.',
} as const;
