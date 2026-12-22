/** Built-in texts of WarFab. Plural entries pick a form with `Intl.PluralRules`. */

export type WarFabPluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & {
  other: string;
};

export interface WarFabMessages {
  moved: string;
  actionCount: WarFabPluralForms;
  opened: WarFabPluralForms;
  closed: string;
  working: string;
  done: string;
  failed: string;
  timedOut: string;
  confirm: string;
  cancel: string;
  undo: string;
  undone: string;
  denied: string;
  checking: string;
  unavailable: string;
  position: string;
  changedLabel: string;
  changedBadge: string;
  changedProgress: string;
  added: string;
  removed: string;
  noChange: string;
  keyEnterSpace: string;
  keyArrows: string;
  keyHomeEnd: string;
  keyEscape: string;
  keyLetters: string;
  keyMenu: string;
  keyAltArrows: string;
  actActivate: string;
  actBrowse: string;
  actEnds: string;
  actClose: string;
  actJump: string;
  actHold: string;
  actMove: string;
  actAnywhere: string;
  actDismiss: string;
  gestureClick: string;
  altEnterSpace: string;
  gestureHover: string;
  altFocus: string;
  gestureHoverOpen: string;
  gestureHold: string;
  altHold: string;
  gestureDrag: string;
  altDrag: string;
}

const EN: WarFabMessages = {
  moved: 'Button moved',
  actionCount: { one: '{count} action', other: '{count} actions' },
  opened: {
    one: '{count} action available',
    other: '{count} actions available',
  },
  closed: 'Actions closed',
  working: 'Working',
  done: '{label} completed',
  failed: '{label} failed',
  timedOut: '{label} timed out',
  confirm: 'Confirm',
  cancel: 'Cancel',
  undo: 'Undo',
  undone: '{label} undone',
  denied: 'Not allowed',
  checking: 'Checking permission',
  unavailable: 'unavailable',
  position: '{index} of {count}',
  changedLabel: 'Action is now {value}',
  changedBadge: 'Badge is now {value}',
  changedProgress: 'Progress is now {value}',
  added: 'Added {value}',
  removed: 'Removed {value}',
  noChange: 'No change',
  keyEnterSpace: 'Enter / Space',
  keyArrows: 'Arrow keys',
  keyHomeEnd: 'Home / End',
  keyEscape: 'Escape',
  keyLetters: 'Letters',
  keyMenu: 'Shift+F10 / Menu',
  keyAltArrows: 'Alt+Arrows',
  actActivate: 'activate',
  actBrowse: 'open and move between actions',
  actEnds: 'first or last action',
  actClose: 'close one level',
  actJump: 'jump to an action by name',
  actHold: 'open the actions (same as holding)',
  actMove: 'move',
  actAnywhere: 'activate from anywhere',
  actDismiss: 'dismiss the tooltip',
  gestureClick: 'click',
  altEnterSpace: 'Enter or Space',
  gestureHover: 'hover tooltip',
  altFocus: 'focus the button',
  gestureHoverOpen: 'hover to open',
  gestureHold: 'hold and drag to an action',
  altHold: 'Shift+F10, arrows, Enter',
  gestureDrag: 'drag to move',
  altDrag: 'Alt+Arrow keys',
};

const ES: WarFabMessages = {
  moved: 'Botón movido',
  actionCount: { one: '{count} acción', other: '{count} acciones' },
  opened: {
    one: '{count} acción disponible',
    other: '{count} acciones disponibles',
  },
  closed: 'Acciones cerradas',
  working: 'Procesando',
  done: '{label} completado',
  failed: '{label} falló',
  timedOut: '{label} agotó el tiempo',
  confirm: 'Confirmar',
  cancel: 'Cancelar',
  undo: 'Deshacer',
  undone: '{label} deshecho',
  denied: 'No permitido',
  checking: 'Comprobando permiso',
  unavailable: 'no disponible',
  position: '{index} de {count}',
  changedLabel: 'La acción ahora es {value}',
  changedBadge: 'La insignia ahora es {value}',
  changedProgress: 'El progreso ahora es {value}',
  added: 'Se agregó {value}',
  removed: 'Se quitó {value}',
  noChange: 'Sin cambios',
  keyEnterSpace: 'Enter / Espacio',
  keyArrows: 'Flechas',
  keyHomeEnd: 'Inicio / Fin',
  keyEscape: 'Escape',
  keyLetters: 'Letras',
  keyMenu: 'Mayús+F10 / Menú',
  keyAltArrows: 'Alt+Flechas',
  actActivate: 'activar',
  actBrowse: 'abrir y recorrer las acciones',
  actEnds: 'primera o última acción',
  actClose: 'cerrar un nivel',
  actJump: 'saltar a una acción por su nombre',
  actHold: 'abrir las acciones (igual que mantener pulsado)',
  actMove: 'mover',
  actAnywhere: 'activar desde cualquier lugar',
  actDismiss: 'cerrar el tooltip',
  gestureClick: 'clic',
  altEnterSpace: 'Enter o Espacio',
  gestureHover: 'tooltip al pasar el puntero',
  altFocus: 'enfocar el botón',
  gestureHoverOpen: 'abrir al pasar el puntero',
  gestureHold: 'mantener y arrastrar hasta una acción',
  altHold: 'Mayús+F10, flechas, Enter',
  gestureDrag: 'arrastrar para mover',
  altDrag: 'Alt+Flechas',
};

const AR: Partial<WarFabMessages> = {
  moved: 'تم نقل الزر',
  actionCount: {
    zero: 'لا إجراءات',
    one: 'إجراء واحد',
    two: 'إجراءان',
    few: '{count} إجراءات',
    many: '{count} إجراءً',
    other: '{count} إجراء',
  },
  closed: 'أُغلقت الإجراءات',
  working: 'جارٍ العمل',
  confirm: 'تأكيد',
  cancel: 'إلغاء',
  undo: 'تراجع',
  position: '{index} من {count}',
};

const CATALOGS: Record<string, Partial<WarFabMessages>> = {
  en: EN,
  es: ES,
  ar: AR,
};

const overrides = new Map<string, Partial<WarFabMessages>>();

/** Replaces built-in texts for every FAB of a language (for example `fr`). */
export function setFabMessages(
  locale: string,
  messages: Partial<WarFabMessages>,
): void {
  const language = locale.split('-')[0]!.toLowerCase();
  // A plural entry without `other` could leave a count unsaid: reject it.
  for (const [key, value] of Object.entries(messages))
    if (typeof value === 'object' && typeof value?.other !== 'string')
      throw new TypeError(`Message "${key}" needs an "other" form`);
  overrides.set(language, { ...overrides.get(language), ...messages });
}

function pluralCategory(locale: string, count: number): Intl.LDMLPluralRule {
  try {
    return new Intl.PluralRules(locale).select(count);
  } catch {
    return count === 1 ? 'one' : 'other';
  }
}

/**
 * Formats a message: instance overrides, then `setFabMessages`, then the built-in
 * language, then English. `{name}` placeholders without a value are kept.
 */
export function formatFabMessage(
  key: keyof WarFabMessages,
  locale: string,
  values: Readonly<Record<string, string | number>> = {},
  own?: Partial<WarFabMessages>,
  format: (value: number) => string = String,
): string {
  const language = locale.split('-')[0]!.toLowerCase();
  const entry =
    own?.[key] ??
    overrides.get(language)?.[key] ??
    CATALOGS[language]?.[key] ??
    EN[key];
  let template: string;
  if (typeof entry === 'string') template = entry;
  else {
    const count = Number(values['count'] ?? 0);
    template = entry[pluralCategory(locale, count)] ?? entry.other;
  }
  return String(template).replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = values[name];
    if (value === undefined) return match;
    return typeof value === 'number' ? format(value) : value;
  });
}
