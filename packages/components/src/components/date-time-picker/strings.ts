/** A message is text with `{name}` slots, or plural forms chosen by `{count}`. */
export type WarDateTimePickerMessage =
  | string
  | Partial<Record<Intl.LDMLPluralRule, string>>
  | ((values: Record<string, string | number>) => string);
export type WarDateTimePickerMessages = Record<
  string,
  WarDateTimePickerMessage
>;

const en: WarDateTimePickerMessages = {
  now: 'Now',
  noOptions: 'No times available',
  checking: 'Checking this time…',
  retry: 'Retry',
  time: 'Time',
  hours: 'Hours',
  minutes: 'Minutes',
  seconds: 'Seconds',
  period: 'Period',
  clock: 'Clock',
  emptySegment: 'Empty',
  hoursSpoken: '{n} hours',
  minutesSpoken: '{n} minutes',
  secondsSpoken: '{n} seconds',
  useTextInput: 'Use text input',
  useClock: 'Use clock',
  timeSlots: 'Time slots',
  timeView: 'Time view',
  increase: 'Increase {unit}',
  decrease: 'Decrease {unit}',
  open: 'Open calendar',
  choose: 'Choose date',
  clear: 'Clear',
  cancel: 'Cancel',
  ok: 'OK',
  today: 'Today',
  previous: 'Previous {unit}',
  next: 'Next {unit}',
  month: 'month',
  year: 'year',
  decade: 'decade',
  century: 'century',
  format: 'Format: {format}',
  selectedDays: { one: '{count} day selected', other: '{count} days selected' },
  presets: 'Presets',
  customRange: 'Custom range',
  lastN: 'Last',
  apply: 'Apply',
  yesterday: 'Yesterday',
  tomorrow: 'Tomorrow',
  'this:week': 'This week',
  'this:month': 'This month',
  'this:quarter': 'This quarter',
  'this:year': 'This year',
  'previous:week': 'Last week',
  'previous:month': 'Last month',
  'previous:quarter': 'Last quarter',
  'previous:year': 'Last year',
  'todate:month': 'Month to date',
  'todate:quarter': 'Quarter to date',
  'todate:year': 'Year to date',
  'fiscal:quarter': 'Fiscal quarter',
  'fiscal:year': 'Fiscal year',
  'last:day': { one: 'Last {count} day', other: 'Last {count} days' },
  'last:week': { one: 'Last {count} week', other: 'Last {count} weeks' },
  'last:month': { one: 'Last {count} month', other: 'Last {count} months' },
  'last:year': { one: 'Last {count} year', other: 'Last {count} years' },
};

const es: WarDateTimePickerMessages = {
  open: 'Abrir calendario',
  choose: 'Elegir fecha',
  clear: 'Borrar',
  cancel: 'Cancelar',
  ok: 'Aceptar',
  today: 'Hoy',
  previous: 'Anterior: {unit}',
  next: 'Siguiente: {unit}',
  month: 'mes',
  year: 'año',
  decade: 'década',
  century: 'siglo',
  format: 'Formato: {format}',
  selectedDays: {
    one: '{count} día seleccionado',
    other: '{count} días seleccionados',
  },
  presets: 'Atajos',
  customRange: 'Rango personalizado',
  lastN: 'Últimos',
  apply: 'Aplicar',
  yesterday: 'Ayer',
  tomorrow: 'Mañana',
  'this:week': 'Esta semana',
  'this:month': 'Este mes',
  'this:quarter': 'Este trimestre',
  'this:year': 'Este año',
  'previous:week': 'Semana pasada',
  'previous:month': 'Mes pasado',
  'previous:quarter': 'Trimestre pasado',
  'previous:year': 'Año pasado',
  'todate:month': 'Mes hasta hoy',
  'todate:quarter': 'Trimestre hasta hoy',
  'todate:year': 'Año hasta hoy',
  'fiscal:quarter': 'Trimestre fiscal',
  'fiscal:year': 'Año fiscal',
  'last:day': { one: 'Último {count} día', other: 'Últimos {count} días' },
  'last:week': {
    one: 'Última {count} semana',
    other: 'Últimas {count} semanas',
  },
  'last:month': { one: 'Último {count} mes', other: 'Últimos {count} meses' },
  'last:year': { one: 'Último {count} año', other: 'Últimos {count} años' },
};

const builtin: Record<string, WarDateTimePickerMessages> = { en, es };
const registry = new Map<string, WarDateTimePickerMessages>();

/** Adds a message pack for a locale tag, for every picker. Later packs for a tag merge over earlier ones. */
export function registerLocaleText(
  locale: string,
  pack: WarDateTimePickerMessages,
): void {
  registry.set(locale, { ...registry.get(locale), ...pack });
}

/** Removes a registered pack. */
export function unregisterLocaleText(locale: string): boolean {
  return registry.delete(locale);
}

/** The registered pack (or the built-in English catalog) for a tag. */
export function getLocaleText(
  locale: string,
): WarDateTimePickerMessages | undefined {
  return registry.get(locale) ?? builtin[locale];
}

/** Every key of the English catalog: the documented set of translatable strings. */
export function messageKeys(): string[] {
  return Object.keys(en);
}

/** `es-MX` → `es-MX`, `es`, then the optional fallback, then `en`. */
export function fallbackChain(locale: string, fallback?: string): string[] {
  const parts = locale.split('-');
  const chain = parts.map((_, i) => parts.slice(0, parts.length - i).join('-'));
  return [...new Set([...chain, ...(fallback ? [fallback] : []), 'en'])];
}

export function translate(
  key: string,
  locale: string,
  values: Record<string, string | number> = {},
  options: {
    overrides?: WarDateTimePickerMessages | undefined;
    packs?: ReadonlyMap<string, WarDateTimePickerMessages>;
    fallback?: string | undefined;
    /** Called when no entry for the key exists in the locale's own chain and English answered. */
    onMissing?: (key: string, locale: string) => void;
  } = {},
): string {
  let message: WarDateTimePickerMessage | undefined = options.overrides?.[key];
  let from = message === undefined ? '' : 'instance';
  for (const name of fallbackChain(locale, options.fallback)) {
    if (message !== undefined) break;
    message =
      options.packs?.get(name)?.[key] ??
      registry.get(name)?.[key] ??
      builtin[name]?.[key];
    if (message !== undefined) from = name;
  }
  if (from === 'en' && locale.split('-')[0] !== 'en')
    options.onMissing?.(key, locale);
  let text: string;
  if (typeof message === 'function') text = message(values);
  else if (typeof message === 'object') {
    const rule = new Intl.PluralRules(safeLocale(locale)).select(
      Number(values['count']),
    );
    text = message[rule] ?? message.other ?? key;
  } else text = message ?? key;
  return text.replace(/\{(\w+)\}/g, (all, name: string) =>
    String(values[name] ?? all),
  );
}

/** Keys of the English catalog that a locale pack does not translate. */
export function missingMessages(pack: WarDateTimePickerMessages): string[] {
  return Object.keys(en).filter((key) => !(key in pack));
}

/** The locale itself when the platform understands it, otherwise `en`. */
export function safeLocale(locale: string): string {
  try {
    return Intl.DateTimeFormat.supportedLocalesOf(locale).length > 0
      ? locale
      : 'en';
  } catch {
    return 'en';
  }
}

function digitsOf(system: string): string[] {
  try {
    const format = new Intl.NumberFormat('en', {
      numberingSystem: system,
      useGrouping: false,
    });
    return Array.from({ length: 10 }, (_, i) => format.format(i));
  } catch {
    return [];
  }
}

/** Rewrites ASCII digits in the given numbering system (`arab`, `deva`, …). */
export function toDigits(text: string, system: string | undefined): string {
  if (!system) return text;
  const digits = digitsOf(system);
  return text.replace(/\d/g, (d) => digits[Number(d)] ?? d);
}

export function fromDigits(text: string, system: string | undefined): string {
  if (!system) return text;
  const digits = digitsOf(system);
  return Array.from(text, (char) => {
    const i = digits.indexOf(char);
    return i < 0 ? char : String(i);
  }).join('');
}

/** Day of month in another calendar, for the small second label in a cell. */
export function otherCalendarDay(
  wall: number,
  calendar: string,
  locale: string,
): string {
  return new Intl.DateTimeFormat(`${safeLocale(locale)}-u-ca-${calendar}`, {
    day: 'numeric',
    timeZone: 'UTC',
  }).format(wall);
}

/** "tomorrow", "in 3 days", "yesterday" in the reader's language. */
export function relativeDay(days: number, locale: string): string {
  return new Intl.RelativeTimeFormat(safeLocale(locale), {
    numeric: 'auto',
  }).format(days, 'day');
}

const SYSTEMS = [
  'latn',
  'arab',
  'arabext',
  'beng',
  'deva',
  'fullwide',
  'gujr',
  'guru',
  'khmr',
  'knda',
  'laoo',
  'mlym',
  'mymr',
  'orya',
  'tamldec',
  'telu',
  'thai',
  'tibt',
];

/** Rewrites digits of every supported numbering system (and fullwidth) to ASCII. */
export function fromAnyDigits(text: string): string {
  const table = new Map<string, string>();
  for (const system of SYSTEMS)
    digitsOf(system).forEach((d, i) => table.set(d, String(i)));
  return Array.from(text, (char) => table.get(char) ?? char).join('');
}
