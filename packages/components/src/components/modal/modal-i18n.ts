/** Built-in modal texts. Plural entries are `{ one, other, ... }` maps with `{count}`. */
export type ModalMessage =
  string | Partial<Record<Intl.LDMLPluralRule, string>>;
export type ModalMessages = Record<string, ModalMessage>;

const en: ModalMessages = {
  close: 'Close',
  ok: 'OK',
  confirm: 'Confirm',
  cancel: 'Cancel',
  back: 'Back',
  next: 'Next',
  finish: 'Finish',
  skip: 'Skip',
  previous: 'Previous',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  loading: 'Loading…',
  retry: 'Retry',
  failed: 'Something went wrong.',
  empty: 'Nothing to show.',
  invalid: 'The data is not valid.',
  errors: {
    one: '{count} field needs attention',
    other: '{count} fields need attention',
  },
  remaining: {
    one: 'Closes in {count} second',
    other: 'Closes in {count} seconds',
  },
  extend: 'More time',
  dontShow: 'Do not show this again',
  typeToConfirm: 'Type {text} to confirm',
  minimize: 'Minimise',
  maximize: 'Maximise',
  restore: 'Restore',
  move: 'Move with arrow keys',
  resize: 'Resize with arrow keys',
  step: 'Step {step} of {total}',
  opened: '{name} opened',
  closed: '{name} closed',
  keys: 'Escape closes. Tab and Shift+Tab move between controls.',
  attention: 'This dialog needs your answer.',
  discard: 'Discard unsaved changes?',
  keep: 'Keep editing',
  discardConfirm: 'Discard',
};

const es: ModalMessages = {
  close: 'Cerrar',
  ok: 'Aceptar',
  confirm: 'Confirmar',
  cancel: 'Cancelar',
  back: 'Atrás',
  next: 'Siguiente',
  finish: 'Finalizar',
  skip: 'Omitir',
  previous: 'Anterior',
  loading: 'Cargando…',
  retry: 'Reintentar',
  failed: 'Algo salió mal.',
  empty: 'No hay nada que mostrar.',
  errors: {
    one: '{count} campo requiere atención',
    other: '{count} campos requieren atención',
  },
  remaining: {
    one: 'Se cierra en {count} segundo',
    other: 'Se cierra en {count} segundos',
  },
  extend: 'Más tiempo',
  dontShow: 'No volver a mostrar',
  typeToConfirm: 'Escriba {text} para confirmar',
  step: 'Paso {step} de {total}',
  opened: '{name} abierto',
  closed: '{name} cerrado',
  discard: '¿Descartar los cambios sin guardar?',
  keep: 'Seguir editando',
  discardConfirm: 'Descartar',
};

const registry = new Map<string, ModalMessages>([
  ['en', en],
  ['es', es],
]);

/** Adds or overrides the texts of one locale for every modal. @exception default-path */
export function setModalMessages(
  locale: string,
  messages: ModalMessages,
): void {
  registry.set(locale, { ...registry.get(locale), ...messages });
}

/** Returns a safe BCP 47 locale; unknown or invalid input falls back to `en`. @exception default-path */
export function modalLocale(locale: string): string {
  try {
    return Intl.NumberFormat.supportedLocalesOf(locale || 'en')[0] ?? 'en';
  } catch {
    return 'en';
  }
}

/** Replaces letters with accented ones to build pseudo-localized text. @exception default-path */
function pseudo(text: string): string {
  const accents: Record<string, string> = {
    a: 'á',
    e: 'é',
    i: 'í',
    o: 'ó',
    u: 'ú',
  };
  const expanded = text.replace(/\{[^}]+\}|[aeiou]/g, (m) => accents[m] ?? m);
  return `[${expanded}${'~'.repeat(Math.ceil(text.length * 0.4))}]`;
}

export interface ModalTextOptions {
  locale?: string;
  messages?: ModalMessages;
  pseudo?: boolean;
  numberingSystem?: string;
}

/** Resolves one message with plural rules, placeholders and fallbacks. @exception default-path */
export function modalText(
  key: string,
  values: Record<string, string | number> = {},
  options: ModalTextOptions = {},
): string {
  const locale = modalLocale(options.locale ?? 'en');
  const entry =
    options.messages?.[key] ??
    registry.get(locale)?.[key] ??
    registry.get(locale.split('-')[0] ?? '')?.[key] ??
    en[key] ??
    key;
  let text =
    typeof entry === 'string'
      ? entry
      : (entry[new Intl.PluralRules(locale).select(Number(values.count))] ??
        entry.other ??
        key);
  if (options.pseudo) text = pseudo(text);
  return text.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = values[name];
    if (value === undefined) return match;
    return typeof value === 'number'
      ? new Intl.NumberFormat(locale, {
          numberingSystem: options.numberingSystem || undefined,
        }).format(value)
      : value;
  });
}

export type ModalFormat =
  | ({ type: 'number' } & Intl.NumberFormatOptions)
  | ({ type: 'date' } & Intl.DateTimeFormatOptions);

/** Formats numbers, currencies, units and dates for a locale and calendar. @exception default-path */
export function modalFormat(
  value: number | Date,
  format: ModalFormat,
  locale = 'en',
): string {
  const safe = modalLocale(locale);
  const full = locale.startsWith(safe) ? locale : safe;
  const { type, ...options } = format;
  if (type === 'date')
    return new Intl.DateTimeFormat(full, options).format(value);
  return new Intl.NumberFormat(full, options).format(Number(value));
}

/** Sorts labels with the collation rules of a locale. @exception default-path */
export function modalSort(items: readonly string[], locale = 'en'): string[] {
  return [...items].sort(
    new Intl.Collator(modalLocale(locale), { numeric: true }).compare,
  );
}

/** Converts native digits (Arabic, Persian, Devanagari) to ASCII digits. @exception default-path */
export function modalNormalizeDigits(text: string): string {
  return text.replace(/[٠-٩۰-۹०-९]/g, (digit) => {
    const code = digit.charCodeAt(0);
    return String(
      code - (code >= 0x0966 ? 0x0966 : code >= 0x06f0 ? 0x06f0 : 0x0660),
    );
  });
}
