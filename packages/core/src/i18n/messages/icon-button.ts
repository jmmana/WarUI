export const en = {
  iconButtonBadgeCount: {
    type: 'plural',
    argument: 'count',
    variants: { one: '# notification', other: '# notifications' },
  },
  iconButtonMore: 'More actions',
  iconButtonStatePressed: 'pressed',
  iconButtonStateNotPressed: 'not pressed',
  iconButtonStateBusy: 'busy',
  iconButtonStateDisabled: 'disabled',
  iconButtonPosition: '{position} of {size}',
  iconButtonDone: 'Done',
  iconButtonFailed: 'Failed',
  iconButtonChanges: '{label}: {changes}',
  iconButtonNoChanges: '{label}: no changes',
} as const;

export const es = {
  iconButtonBadgeCount: {
    type: 'plural',
    argument: 'count',
    variants: { one: '# notificación', other: '# notificaciones' },
  },
  iconButtonMore: 'Más acciones',
  iconButtonStatePressed: 'activado',
  iconButtonStateNotPressed: 'desactivado',
  iconButtonStateBusy: 'ocupado',
  iconButtonStateDisabled: 'deshabilitado',
  iconButtonPosition: '{position} de {size}',
  iconButtonDone: 'Hecho',
  iconButtonFailed: 'Falló',
  iconButtonChanges: '{label}: {changes}',
  iconButtonNoChanges: '{label}: sin cambios',
} as const;
