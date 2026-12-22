import {
  formatDate,
  formatNumber,
  formatRelativeTime,
} from '@warlockcode/warui-core/i18n/formatters';
import { Messages, type MessageValues } from '@warlockcode/warui-core/i18n/catalog';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { ControllerHost } from '../../controllers/focus-utils.js';
import { type WhenOptions, type WarCollapsePseudo, withNumbering, PLURAL_KEYS } from './collapse-locale-part-1.js';


/** Formats a date in the locale, calendar and time zone; never throws. */
export function formatWhen(date: Date | undefined, o: WhenOptions): string {
  if (!date) return '';
  const extra: Record<string, string> = {};
  if (o.numberingSystem) extra.numberingSystem = o.numberingSystem;
  if (o.relative) {
    const days = Math.round((date.getTime() - o.now.getTime()) / 86_400_000);
    try {
      return formatRelativeTime(days, 'day', o.locale, {
        numeric: 'auto',
        ...extra,
      });
    } catch {
      return formatRelativeTime(days, 'day', o.locale, { numeric: 'auto' });
    }
  }
  const settings: Record<string, string> = { ...extra };
  if (o.calendar) settings.calendar = o.calendar;
  if (o.timeZone) settings.timeZone = o.timeZone;
  const base = Object.keys(o.dateFormat).length
    ? o.dateFormat
    : { dateStyle: 'medium' };
  const attempts: Intl.DateTimeFormatOptions[] = [
    { ...base, ...settings },
    { ...base, ...(o.timeZone ? { timeZone: o.timeZone } : {}) },
    base,
    { dateStyle: 'medium' },
  ];
  for (const options of attempts) {
    try {
      return formatDate(date, o.locale, options);
    } catch {
      // Unsupported calendar, zone or option: use the next fallback.
    }
  }
  return date.toISOString();
}


export const ACCENTS: Readonly<Record<string, string>> = {
  a: 'à',
  e: 'é',
  i: 'î',
  o: 'ö',
  u: 'ü',
  c: 'ç',
  n: 'ñ',
  y: 'ý',
  A: 'Å',
  E: 'É',
  I: 'Î',
  O: 'Ö',
  U: 'Ü',
  C: 'Ç',
  N: 'Ñ',
  Y: 'Ý',
};


/** Pseudo-localises text: accents, about 40% longer, brackets; untranslated text is flagged. */
export function pseudoText(
  text: string,
  mode: WarCollapsePseudo,
  untranslated: boolean,
): string {
  if (mode === 'off') return text;
  let out = text;
  if (mode !== 'mirror') {
    const accented = text.replace(
      /[aeioucnyAEIOUCNY]/g,
      (c) => ACCENTS[c] ?? c,
    );
    out = `[${accented}${'~'.repeat(Math.ceil(text.length * 0.4))}]`;
  }
  return untranslated ? `!! ${out}` : out;
}


export const tallScripts = new Set([
  'Arab',
  'Deva',
  'Beng',
  'Taml',
  'Telu',
  'Knda',
  'Mlym',
  'Thai',
  'Khmr',
  'Mymr',
  'Laoo',
  'Tibt',
  'Sinh',
  'Guru',
  'Gujr',
]);


/** Line height that fits scripts with tall or stacked glyphs, or undefined for the default. */
export function scriptLineHeight(locale: string): number | undefined {
  try {
    const script = new Intl.Locale(locale).maximize().script;
    return script && tallScripts.has(script) ? 1.7 : undefined;
  } catch {
    return undefined;
  }
}


/** Localisation of a collapse: per-element catalog, numbering system and test locale. */
export class CollapseText extends LocalizeController {
  constructor(
    host: ControllerHost,
    private readonly catalog: Messages,
    private readonly options: () => {
      numberingSystem: string;
      pseudo: WarCollapsePseudo;
    },
  ) {
    super(host, catalog);
  }

  override message(key: string, values?: MessageValues): string {
    const { numberingSystem } = this.options();
    if (!numberingSystem) return super.message(key, values);
    const locale = withNumbering(this.locale, numberingSystem);
    const shown: Record<string, string | number> = {};
    for (const [name, value] of Object.entries(values ?? {}))
      shown[name] =
        typeof value === 'number' && !PLURAL_KEYS.has(key)
          ? formatNumber(value, locale)
          : value;
    return this.catalog.format(key, locale, shown);
  }

  /** Text for the screen: pseudo-localised and flagged when the language lacks it. */
  visible(key: string, values?: MessageValues): string {
    const { pseudo } = this.options();
    return pseudoText(
      this.message(key, values),
      pseudo,
      !this.catalog.has(key, this.locale) && this.locale.split('-')[0] !== 'en',
    );
  }
}
