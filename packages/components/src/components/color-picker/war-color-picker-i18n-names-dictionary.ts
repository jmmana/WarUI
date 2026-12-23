import { type WarColorPickerColor, serializeColor } from './color.js';
import { namedHex, NAMED } from './named-colors.js';
import { rec, str, localeOf } from './war-color-picker-i18n.js';

export type Full = Required<WarColorPickerColor>;

/** A dictionary maps display names to a six-digit hex or a CSS keyword. */
export interface ColorDictionary {
  id: string;
  /** Language the names belong to; omitted for locale-independent dictionaries. */
  locale?: string;
  names: Record<string, string>;
}

interface Entry {
  name: string;
  hex: string;
  dictionary: string;
  lab?: number[];
  ok?: number[];
}

const DICTS = new Map<string, ColorDictionary>();

const cache = new Map<string, Entry[]>();

const hexOf = (value: string): string | undefined =>
  /^#?[0-9a-f]{6}$/i.test(value)
    ? value.replace('#', '').toLowerCase()
    : namedHex(value);

const lang = (s: string) => s.toLowerCase().split('-')[0]!;


/** Registers (or replaces) a dictionary; the id is its identity. */
export function registerColorDictionary(dict: ColorDictionary): void {
  DICTS.set(dict.id, dict);
  cache.delete(dict.id);
}

export function unregisterColorDictionary(id: string): void {
  if (id !== 'css') DICTS.delete(id);
  cache.delete(id);
}

export const listColorDictionaries = (): string[] => [...DICTS.keys()];

export function entries(id: string): Entry[] {
  const hit = cache.get(id);
  if (hit) return hit;
  const dict = DICTS.get(id);
  const out: Entry[] = [];
  if (dict)
    for (const [name, value] of Object.entries(dict.names)) {
      const hex = hexOf(value);
      if (hex) out.push({ name, hex, dictionary: id });
    }
  cache.set(id, out);
  return out;
}


registerColorDictionary({
  id: 'css',
  names: Object.fromEntries(NAMED),
});

const LOCAL: Record<string, string> = {
  fr: 'rouge vert bleu jaune orange violet rose marron noir blanc gris cyan magenta or marine argent turquoise',
  es: 'rojo verde azul amarillo naranja morado rosa marrón negro blanco gris cian magenta oro marino plata turquesa',
  de: 'rot grün blau gelb orange lila rosa braun schwarz weiß grau cyan magenta gold marineblau silber türkis',
  ja: '赤 緑 青 黄色 橙 紫 ピンク 茶 黒 白 灰 シアン マゼンタ 金 紺 銀 ターコイズ',
};

const TARGETS =
  'red green blue yellow orange purple pink brown black white gray aqua fuchsia gold navy silver turquoise'.split(
    ' ',
  );

for (const [code, list] of Object.entries(LOCAL)) {
  const words = list.split(' ');
  const names: Record<string, string> = {};
  const order = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
  order.forEach((i) => {
    if (words[i]) names[words[i]] = TARGETS[i]!;
  });
  registerColorDictionary({ id: `css-${code}`, locale: code, names });
}


export function active(host: object): string[] {
  const r = rec(host);
  const off = new Set((r.disabledColorDictionaries as string[]) ?? []);
  const ids = r.colorDictionaries as string[] | undefined;
  if (ids) return ids.filter((id) => DICTS.has(id) && !off.has(id));
  const l = lang(str(r.colorNameLocale, localeOf(host)));
  const own: string[] = [];
  const free: string[] = [];
  for (const [id, d] of DICTS) {
    if (id === 'css' || off.has(id)) continue;
    if (d.locale ? lang(d.locale) === l : true)
      (d.locale ? own : free).push(id);
  }
  return [...own, ...free, ...(off.has('css') ? [] : ['css'])];
}

export const hexColor = (c: WarColorPickerColor) =>
  serializeColor({ ...c, a: 1 }, 'hex')
    .slice(1)
    .toLowerCase();


export interface NameMatch {
  name: string;
  dictionary: string;
  hex: string;
  canonical: string;
  exact: boolean;
  distance: number;
}

export const canonical = (hex: string) =>
  [...NAMED].find(([, v]) => v === hex)?.[0] ?? `#${hex}`;

/** Exact name for the colour, searching the active dictionaries in order. */
export function getNameFor(
  host: object,
  color: WarColorPickerColor,
): NameMatch | undefined {
  const hex = hexColor(color);
  for (const id of active(host)) {
    const e = entries(id).find((x) => x.hex === hex);
    if (e)
      return {
        name: e.name,
        dictionary: id,
        hex,
        canonical: canonical(hex),
        exact: true,
        distance: 0,
      };
  }
  return undefined;
}
