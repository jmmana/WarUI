import { WarColorPicker } from './war-color-picker.js';
import { features, type SwatchesHost } from './features.js';
import { normalize, serializeColor } from './color.js';

type Msgs = Record<string, string>;
type Rec = Record<string, unknown>;
export const rec = (host: object) => host as Rec;
const str = (v: unknown, fallback: string): string =>
  typeof v === 'string' && v ? v : fallback;
const lc = (s: string) => s.toLowerCase();

/** Built-in English strings; each user-facing label of the i18n layer is a key. */
export const defaultMessages: Msgs = {
  hue: 'Hue',
  alpha: 'Opacity',
  area: 'Saturation and value',
  fields: 'Color fields',
  hex: 'Hex color',
  loading: 'Loading language',
  closeTo: 'close to {name}',
  'ch.r.short': 'R',
  'ch.r.full': 'Red',
  'ch.g.short': 'G',
  'ch.g.full': 'Green',
  'ch.b.short': 'B',
  'ch.b.full': 'Blue',
  'ch.h.short': 'H',
  'ch.h.full': 'Hue',
  'ch.s.short': 'S',
  'ch.s.full': 'Saturation',
  'ch.l.short': 'L',
  'ch.l.full': 'Lightness',
  'ch.v.short': 'V',
  'ch.v.full': 'Value',
  'ch.a.short': 'A',
  'ch.a.full': 'Alpha',
  'unit.rad.word': 'radians',
  'unit.grad.word': 'gradians',
  'unit.turn.word': 'turns',
  savedSwatches:
    '{n, plural, =0 {No saved swatches} one {# saved swatch} other {# saved swatches}}',
};
const CATALOGS = new Map<string, Msgs>([['en', defaultMessages]]);
const BUILTIN: Record<string, Msgs> = {
  de: {
    hue: 'Farbton',
    alpha: 'Deckkraft',
    area: 'Sättigung und Helligkeit',
    fields: 'Farbfelder',
    hex: 'Hex-Farbe',
    loading: 'Sprache wird geladen',
    closeTo: 'nahe an {name}',
    'ch.r.short': 'R',
    'ch.r.full': 'Rot',
    'ch.g.short': 'G',
    'ch.g.full': 'Grün',
    'ch.b.short': 'B',
    'ch.b.full': 'Blau',
    'ch.h.short': 'F',
    'ch.h.full': 'Farbton',
    'ch.s.short': 'S',
    'ch.s.full': 'Sättigung',
    'ch.l.short': 'H',
    'ch.l.full': 'Helligkeit',
    'ch.a.full': 'Deckkraft',
    'unit.rad.word': 'Radiant',
    'unit.grad.word': 'Gon',
    'unit.turn.word': 'Umdrehungen',
  },
  fr: {
    hue: 'Teinte',
    alpha: 'Opacité',
    area: 'Saturation et valeur',
    fields: 'Champs de couleur',
    hex: 'Couleur hexadécimale',
    closeTo: 'proche de {name}',
    'ch.r.short': 'R',
    'ch.r.full': 'Rouge',
    'ch.g.short': 'V',
    'ch.g.full': 'Vert',
    'ch.b.short': 'B',
    'ch.b.full': 'Bleu',
    'ch.h.short': 'T',
    'ch.h.full': 'Teinte',
    'ch.s.short': 'S',
    'ch.s.full': 'Saturation',
    'ch.l.short': 'L',
    'ch.l.full': 'Luminosité',
    'ch.a.full': 'Opacité',
    'unit.rad.word': 'radians',
    'unit.grad.word': 'grades',
    'unit.turn.word': 'tours',
  },
  es: {
    hue: 'Tono',
    alpha: 'Opacidad',
    area: 'Saturación y valor',
    fields: 'Campos de color',
    hex: 'Color hexadecimal',
    closeTo: 'cerca de {name}',
    'ch.r.short': 'R',
    'ch.r.full': 'Rojo',
    'ch.g.short': 'V',
    'ch.g.full': 'Verde',
    'ch.b.short': 'A',
    'ch.b.full': 'Azul',
    'ch.h.short': 'T',
    'ch.h.full': 'Tono',
    'ch.s.short': 'S',
    'ch.s.full': 'Saturación',
    'ch.l.short': 'L',
    'ch.l.full': 'Luminosidad',
    'ch.a.full': 'Opacidad',
    'unit.rad.word': 'radianes',
    'unit.grad.word': 'gradianes',
    'unit.turn.word': 'vueltas',
  },
  ja: {
    hue: '色相',
    alpha: '不透明度',
    area: '彩度と明度',
    fields: '色のフィールド',
    closeTo: '{name}に近い',
    'ch.r.short': '赤',
    'ch.r.full': '赤',
    'ch.g.short': '緑',
    'ch.g.full': '緑',
    'ch.b.short': '青',
    'ch.b.full': '青',
    'ch.h.short': '相',
    'ch.h.full': '色相',
    'ch.s.short': '彩',
    'ch.s.full': '彩度',
    'ch.l.short': '輝',
    'ch.l.full': '輝度',
    'ch.a.full': '不透明度',
  },
  ar: {
    hue: 'التدرج',
    alpha: 'التعتيم',
    fields: 'حقول اللون',
    'ch.r.full': 'أحمر',
    'ch.g.full': 'أخضر',
    'ch.b.full': 'أزرق',
    'ch.h.full': 'التدرج',
    'ch.s.full': 'التشبع',
    'ch.l.full': 'السطوع',
    savedSwatches:
      '{n, plural, =0 {لا عينات محفوظة} one {عينة محفوظة واحدة} two {عينتان محفوظتان} few {# عينات محفوظة} many {# عينة محفوظة} other {# عينة محفوظة}}',
  },
  pl: {
    savedSwatches:
      '{n, plural, one {# zapisana próbka} few {# zapisane próbki} many {# zapisanych próbek} other {# zapisanej próbki}}',
  },
  ru: {
    savedSwatches:
      '{n, plural, one {# сохранённый образец} few {# сохранённых образца} many {# сохранённых образцов} other {# сохранённого образца}}',
  },
  tr: { alpha: 'Opaklık', hue: 'Ton' },
  he: { hue: 'גוון', alpha: 'אטימות' },
  fa: { hue: 'فام', alpha: 'تیرگی' },
};
for (const [k, v] of Object.entries(BUILTIN)) CATALOGS.set(k, v);

/** Adds (or merges into) the global catalog of a locale. */
export function registerLocale(locale: string, messages: Msgs): void {
  const key = lc(locale);
  CATALOGS.set(key, { ...CATALOGS.get(key), ...messages });
}
export function unregisterLocale(locale: string): void {
  if (lc(locale) !== 'en') CATALOGS.delete(lc(locale));
}
export const hasLocale = (locale: string): boolean => CATALOGS.has(lc(locale));

const chain = (tag: string): string[] => {
  const l = lc(tag);
  const lang = l.split('-')[0]!;
  return l === lang ? [l] : [l, lang];
};
export const localeOf = (host: object): string => str(rec(host).locale, 'en');
function catalogFor(host: object, tag: string): Msgs | undefined {
  const own = rec(host).catalogs as Record<string, Msgs> | undefined;
  let mine: Msgs | undefined;
  if (own) for (const k of Object.keys(own)) if (lc(k) === tag) mine = own[k];
  const global = CATALOGS.get(tag);
  return mine || global ? { ...global, ...mine } : undefined;
}
function find(host: object, tags: string[], key: string): string | undefined {
  for (const tag of tags) {
    const text = catalogFor(host, tag)?.[key];
    if (text !== undefined) return text;
  }
  return undefined;
}
const seen = new WeakMap<object, { sig: unknown[]; keys: Set<string> }>();
function reportMissing(host: object, key: string): void {
  const r = rec(host);
  if (r.localeLoading) return;
  const sig = [r.locale, r.catalogs, r.messages, r.fallbackLocale];
  let s = seen.get(host);
  if (!s || s.sig.some((x, i) => x !== sig[i]))
    seen.set(host, (s = { sig, keys: new Set() }));
  if (s.keys.has(key)) return;
  s.keys.add(key);
  const detail = { key, locale: localeOf(host) };
  (host as unknown as { event(n: string, d: unknown): void }).event(
    'missingMessage',
    detail,
  );
  (r.onMissingMessage as ((d: unknown) => void) | undefined)?.(detail);
}

/** Resolves a key through overrides, the locale chain, the fallback and the strategy. */
export function getMessage(
  host: object,
  key: string,
  vars: Record<string, string | number> = {},
): string {
  const r = rec(host);
  if (r.showMessageKeys) return key;
  const over = (r.messages as Msgs | undefined)?.[key];
  let text = over ?? find(host, chain(localeOf(host)), key);
  if (text === undefined) {
    reportMissing(host, key);
    const strategy = str(r.missingMessageStrategy, 'fallback');
    if (strategy === 'empty') return '';
    const fb = find(host, [...chain(str(r.fallbackLocale, 'en')), 'en'], key);
    text = strategy === 'key' || fb === undefined ? key : fb;
  }
  return formatMessage(host, text, vars);
}

/* ---- plural and parameterized messages (COLO-A09-F19) ---- */
function close(text: string, open: number): number {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '{') depth++;
    else if (text[i] === '}' && --depth === 0) return i;
  }
  return -1;
}
function options(body: string): Map<string, string> {
  const out = new Map<string, string>();
  let i = 0;
  while (i < body.length) {
    const open = body.indexOf('{', i);
    if (open < 0) break;
    const end = close(body, open);
    if (end < 0) break;
    out.set(body.slice(i, open).trim(), body.slice(open + 1, end));
    i = end + 1;
  }
  return out;
}
/** Formats {name} placeholders and {n, plural, ...} / {x, select, ...} blocks. */
export function formatMessage(
  host: object,
  text: string,
  vars: Record<string, string | number> = {},
): string {
  let out = '';
  let i = 0;
  while (i < text.length) {
    const open = text.indexOf('{', i);
    if (open < 0) break;
    const end = close(text, open);
    if (end < 0) break;
    out += text.slice(i, open);
    const inner = text.slice(open + 1, end);
    const m = /^\s*(\w+)\s*,\s*(plural|select)\s*,([\s\S]*)$/.exec(inner);
    if (m) {
      const opts = options(m[3]!);
      const value = vars[m[1]!];
      let pick: string | undefined;
      if (m[2] === 'plural') {
        const n = Number(value ?? 0);
        let cat = 'other';
        try {
          cat = new Intl.PluralRules(localeOf(host)).select(n);
        } catch {
          /* unknown locale: other */
        }
        pick = opts.get(`=${n}`) ?? opts.get(cat) ?? opts.get('other');
        if (pick !== undefined)
          pick = pick.replaceAll('#', formatNumber(host, n));
      } else pick = opts.get(String(value)) ?? opts.get('other');
      out += formatMessage(host, pick ?? '', vars);
    } else out += String(vars[inner.trim()] ?? `{${inner}}`);
    i = end + 1;
  }
  return out + text.slice(i);
}

/* ---- numbers, percent and hue units (COLO-A09-F04..F07, F18) ---- */
const ZEROS: Record<string, number> = {
  arab: 0x660,
  arabext: 0x6f0,
  deva: 0x966,
  beng: 0x9e6,
  thai: 0xe50,
  fullwide: 0xff10,
};
function numberLocale(host: object): string {
  const ns = rec(host).numberingSystem;
  const loc = localeOf(host);
  return typeof ns === 'string' && ns && !loc.includes('-u-')
    ? `${loc}-u-nu-${ns}`
    : loc;
}
const digitsOf = (host: object): number => {
  const r = rec(host);
  const n = Number(
    typeof r.precision === 'number' ? r.precision : (r.displayPrecision ?? 2),
  );
  return Number.isFinite(n) ? Math.min(20, Math.max(0, Math.round(n))) : 2;
};
/** Number text in the picker locale; the emitted value stays a plain number. */
export function formatNumber(
  host: object,
  n: number,
  extra: Intl.NumberFormatOptions = {},
): string {
  const r = rec(host);
  try {
    return new Intl.NumberFormat(numberLocale(host), {
      maximumFractionDigits: digitsOf(host),
      useGrouping: r.useGrouping === true,
      ...(r.numberFormat as Intl.NumberFormatOptions | undefined),
      ...extra,
    }).format(n);
  } catch {
    return String(n);
  }
}
function separators(host: object): { decimal: string; group: string } {
  try {
    const parts = new Intl.NumberFormat(localeOf(host)).formatToParts(
      1234567.5,
    );
    return {
      decimal: parts.find((p) => p.type === 'decimal')?.value ?? '.',
      group: parts.find((p) => p.type === 'group')?.value ?? ',',
    };
  } catch {
    return { decimal: '.', group: ',' };
  }
}
/** Replaces native digits (any known numbering system) with ASCII digits. */
export function asciiDigitsOf(text: string): string {
  let out = '';
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    const zero = Object.values(ZEROS).find((z) => cp >= z && cp <= z + 9);
    out += zero === undefined ? ch : String(cp - zero);
  }
  return out;
}
/** Parses a number typed in the picker locale; undefined when it is not valid. */
export function parseNumber(host: object, text: string): number | undefined {
  const custom = rec(host).parseNumber;
  if (typeof custom === 'function') {
    const out = (custom as (t: string, l: string) => number | undefined)(
      text,
      localeOf(host),
    );
    return typeof out === 'number' && Number.isFinite(out) ? out : undefined;
  }
  let t = text.trim().replace(/[\s  ]/g, '');
  if (rec(host).acceptNativeDigits !== false || rec(host).numberingSystem)
    t = asciiDigitsOf(t);
  else if (/[^\d.,+\-٫٬]/.test(t)) return undefined;
  const { decimal, group } = separators(host);
  const leniency = str(rec(host).numberInputLeniency, 'accept-dot');
  t = t.replaceAll('٫', ',').replaceAll('٬', ',');
  if (leniency === 'any') {
    const last = Math.max(t.lastIndexOf('.'), t.lastIndexOf(','));
    t =
      last < 0
        ? t
        : t.slice(0, last).replace(/[.,]/g, '') + '.' + t.slice(last + 1);
  } else {
    if (t.includes(group) && group !== decimal) t = t.replaceAll(group, '');
    if (t.includes(decimal) && decimal !== '.') t = t.replace(decimal, '.');
    else if (decimal !== '.' && t.includes('.') && leniency === 'strict')
      return undefined;
    else if (decimal !== ',' && t.includes(',') && leniency === 'strict')
      return undefined;
  }
  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(t)) return undefined;
  const n = Number(t);
  return Number.isFinite(n) ? n : undefined;
}
/** Percent text; fraction mode shows 0-1 values and showUnits=false omits the sign. */
export function formatPercent(host: object, fraction: number): string {
  const r = rec(host);
  if (r.percentDisplay === 'fraction')
    return formatNumber(host, fraction, { maximumFractionDigits: 2 });
  if (r.showUnits === false)
    return formatNumber(host, fraction * 100, {
      maximumFractionDigits: Math.min(digitsOf(host), 1),
    });
  return formatNumber(host, fraction, {
    style: 'percent',
    maximumFractionDigits: Math.min(digitsOf(host), 1),
  });
}
/** Parses a percentage with or without the unit; returns a 0-1 fraction. */
export function parsePercent(host: object, text: string): number | undefined {
  const n = parseNumber(host, text.replace(/[%٪﹪％]/g, ''));
  if (n === undefined) return undefined;
  const hasUnit = /[%٪﹪％]/.test(text);
  return hasUnit || rec(host).percentDisplay !== 'fraction' ? n / 100 : n;
}
export type HueUnit = 'deg' | 'rad' | 'grad' | 'turn';
const UNIT_PER_DEG: Record<HueUnit, number> = {
  deg: 1,
  rad: Math.PI / 180,
  grad: 400 / 360,
  turn: 1 / 360,
};
const unitOf = (host: object): HueUnit => {
  const u = rec(host).hueUnit;
  return u === 'rad' || u === 'grad' || u === 'turn' ? u : 'deg';
};
/** Hue text in the active unit, with a symbol or localized word. */
export function formatHue(host: object, degrees: number): string {
  const r = rec(host);
  const unit = unitOf(host);
  const value = degrees * UNIT_PER_DEG[unit];
  const digits = unit === 'rad' || unit === 'turn' ? 3 : digitsOf(host);
  const num = formatNumber(host, value, { maximumFractionDigits: digits });
  if (r.showUnits === false) return num;
  const word = r.degreeStyle === 'word';
  if (unit === 'deg') {
    try {
      return new Intl.NumberFormat(numberLocale(host), {
        style: 'unit',
        unit: 'degree',
        unitDisplay: word ? 'long' : 'narrow',
        maximumFractionDigits: digits,
      }).format(value);
    } catch {
      return `${num}°`;
    }
  }
  return `${num} ${word ? getMessage(host, `unit.${unit}.word`) : unit}`;
}
/** Parses hue text with any supported unit suffix and converts to degrees. */
export function parseHue(host: object, text: string): number | undefined {
  const m = /^\s*([^a-z°º \s]*[\d\p{Nd}][^a-z°º\s]*)\s*(.*?)\s*$/iu.exec(text);
  if (!m) return undefined;
  const n = parseNumber(host, m[1]!);
  if (n === undefined) return undefined;
  const suffix = lc(m[2]!);
  let unit: HueUnit | undefined;
  if (suffix === '') unit = unitOf(host);
  else if (
    /^(°|º|deg|degree|degrees|grad\.?$)/.test(suffix) &&
    suffix !== 'grad'
  )
    unit = 'deg';
  else if (suffix.startsWith('rad')) unit = 'rad';
  else if (suffix === 'grad' || suffix === 'gon' || suffix === 'grade')
    unit =
      suffix === 'grad' && localeOf(host).startsWith('de') ? 'deg' : 'grad';
  else if (suffix.startsWith('turn')) unit = 'turn';
  else {
    for (const u of ['deg', 'rad', 'grad', 'turn'] as const)
      if (lc(getMessage(host, `unit.${u}.word`)) === suffix) unit = u;
  }
  return unit ? n / UNIT_PER_DEG[unit] : undefined;
}

/* ---- direction (COLO-A09-F12, F13) ---- */
const RTL = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'yi', 'ckb', 'dv']);
export const localeDirection = (locale: string): 'ltr' | 'rtl' =>
  RTL.has(lc(locale).split('-')[0]!) ? 'rtl' : 'ltr';
/** Effective direction: own dir, then the nearest ancestor dir, then ltr. */
export function resolvedDirection(host: HTMLElement): 'ltr' | 'rtl' {
  const own = host.getAttribute('dir');
  if (own === 'ltr' || own === 'rtl') return own;
  if (own === 'auto') return localeDirection(localeOf(host));
  const up = host.parentElement?.closest('[dir]')?.getAttribute('dir');
  if (up === 'ltr' || up === 'rtl') return up;
  if (up === 'auto') return localeDirection(localeOf(host));
  const root = host.getRootNode() as ShadowRoot | Document;
  const outer = (root as ShadowRoot).host
    ?.closest?.('[dir]')
    ?.getAttribute('dir');
  return outer === 'rtl' ? 'rtl' : 'ltr';
}

/* ---- runtime locale switching and lazy catalogs (COLO-A09-F17, F20) ---- */
/** Switches locale (and optionally the direction); loads the catalog when a loader exists. */
export async function setLocale(
  host: SwatchesHost,
  locale: string,
): Promise<boolean> {
  const r = rec(host);
  const el = host as unknown as HTMLElement & {
    event(n: string, d: unknown): void;
    requestUpdate(): void;
  };
  r.locale = locale;
  if (r.autoDirection) el.setAttribute('dir', localeDirection(locale));
  const loaders = r.localeLoaders as
    Record<string, () => Promise<Msgs>> | undefined;
  const loader = loaders?.[locale] ?? loaders?.[lc(locale).split('-')[0]!];
  if (!loader || hasLocale(locale)) {
    el.requestUpdate();
    return true;
  }
  r.localeLoading = true;
  el.event('localeLoading', { locale });
  el.requestUpdate();
  try {
    const msgs = await loader();
    if (r.locale !== locale) return false;
    registerLocale(locale, msgs);
    r.localeLoading = false;
    el.event('localeLoad', { locale });
    el.requestUpdate();
    return true;
  } catch (error) {
    r.localeLoading = false;
    el.event('localeError', { locale, error: String(error) });
    el.requestUpdate();
    return false;
  }
}
export { normalize, serializeColor };

declare module './war-color-picker.js' {
  interface WarColorPicker {
    catalogs: Record<string, Record<string, string>> | undefined;
    messages: Record<string, string> | undefined;
    fallbackLocale: string | undefined;
    missingMessageStrategy: 'key' | 'fallback' | 'empty' | undefined;
    onMissingMessage:
      ((detail: { key: string; locale: string }) => void) | undefined;
    showMessageKeys: boolean | undefined;
    channelLabelStyle: 'short' | 'full' | 'none' | undefined;
    useGrouping: boolean | undefined;
    numberInputLeniency: 'strict' | 'accept-dot' | 'any' | undefined;
    parseNumber:
      ((text: string, locale: string) => number | undefined) | undefined;
    percentDisplay: 'percent' | 'fraction' | undefined;
    showUnits: boolean | undefined;
    degreeStyle: 'symbol' | 'word' | undefined;
    numberingSystem: string | undefined;
    acceptNativeDigits: boolean | undefined;
    autoDirection: boolean | undefined;
    mirrorSliders: boolean | undefined;
    mirrorColorArea: boolean | undefined;
    isolateValues: boolean | undefined;
    valueDirection: 'ltr' | 'auto' | undefined;
    localeLoaders:
      Record<string, () => Promise<Record<string, string>>> | undefined;
    localeLoading: boolean | undefined;
    localizedReadout: string[] | undefined;
    readoutFormat: string | undefined;
    getMessage(key: string, vars?: Record<string, string | number>): string;
    formatMessage(text: string, vars?: Record<string, string | number>): string;
    formatNumber(n: number): string;
    parseLocalizedNumber(text: string): number | undefined;
    formatPercent(fraction: number): string;
    parsePercent(text: string): number | undefined;
    formatHue(degrees: number): string;
    parseHue(text: string): number | undefined;
    setLocale(locale: string): Promise<boolean>;
    resolvedDirection(): 'ltr' | 'rtl';
  }
}
const methods: Record<string, (host: SwatchesHost, ...a: never[]) => unknown> =
  {
    getMessage: (h, k: string, v?: Record<string, string | number>) =>
      getMessage(h, k, v),
    formatMessage: (h, t: string, v?: Record<string, string | number>) =>
      formatMessage(h, t, v),
    formatNumber: (h, n: number) => formatNumber(h, n),
    parseLocalizedNumber: (h, t: string) => parseNumber(h, t),
    formatPercent: (h, n: number) => formatPercent(h, n),
    parsePercent: (h, t: string) => parsePercent(h, t),
    formatHue: (h, n: number) => formatHue(h, n),
    parseHue: (h, t: string) => parseHue(h, t),
    setLocale: (h, l: string) => setLocale(h, l),
    resolvedDirection: (h) => resolvedDirection(h as unknown as HTMLElement),
  };
for (const [name, fn] of Object.entries(methods))
  Object.defineProperty(WarColorPicker.prototype, name, {
    value(this: SwatchesHost, ...args: never[]) {
      return fn(this, ...args);
    },
  });
for (const name of [
  'catalogs',
  'fallbackLocale',
  'missingMessageStrategy',
  'onMissingMessage',
  'showMessageKeys',
  'channelLabelStyle',
  'useGrouping',
  'numberInputLeniency',
  'parseNumber',
  'percentDisplay',
  'showUnits',
  'degreeStyle',
  'numberingSystem',
  'acceptNativeDigits',
  'autoDirection',
  'mirrorSliders',
  'mirrorColorArea',
  'isolateValues',
  'valueDirection',
  'localeLoaders',
  'localeLoading',
  'localizedReadout',
  'readoutFormat',
])
  WarColorPicker.createProperty(name, { attribute: false });
export { features };
