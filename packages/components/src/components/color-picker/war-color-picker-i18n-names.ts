import { WarColorPicker } from './war-color-picker.js';
import { type WarColorPickerColor, normalize } from './color.js';
import type { SwatchesHost } from './features.js';
import { rec } from './war-color-picker-i18n.js';
import { getNameFor, type NameMatch, type Full } from './war-color-picker-i18n-names-dictionary.js';
import { getNearestColorName, resolveColorName, suggestColorNames } from './war-color-picker-i18n-names-match.js';

declare module './war-color-picker.js' {
  interface WarColorPicker {
    colorNameLocale: string | undefined;
    showColorName: boolean | undefined;
    showCanonicalKeyword: boolean | undefined;
    nearestColorName: boolean | undefined;
    nameMatchThreshold: number | undefined;
    distanceMetric: 'deltaE2000' | 'oklab' | undefined;
    announceNearest: boolean | undefined;
    colorDictionaries: string[] | undefined;
    disabledColorDictionaries: string[] | undefined;
    acceptColorNames: boolean | undefined;
    nameAutocomplete: boolean | undefined;
    nameMatching: 'exact' | 'ignore-case' | 'ignore-accents' | undefined;
    getNameFor(color?: WarColorPickerColor): NameMatch | undefined;
    getNearestColorName(color?: WarColorPickerColor): NameMatch | undefined;
    resolveColorName(text: string): NameMatch | undefined;
    suggestColorNames(text: string): string[];
  }
}

const colorOf = (host: SwatchesHost, c?: WarColorPickerColor): Full =>
  normalize(c ?? (rec(host).color as Full));

const methods: Record<string, (h: SwatchesHost, a: never) => unknown> = {
  getNameFor: (h, c?: WarColorPickerColor) => getNameFor(h, colorOf(h, c)),
  getNearestColorName: (h, c?: WarColorPickerColor) =>
    getNearestColorName(h, colorOf(h, c)),
  resolveColorName: (h, t: string) => resolveColorName(h, t),
  suggestColorNames: (h, t: string) => suggestColorNames(h, t),
};

for (const [name, fn] of Object.entries(methods))
  Object.defineProperty(WarColorPicker.prototype, name, {
    value(this: SwatchesHost, arg?: never) {
      return fn(this, arg as never);
    },
  });

for (const name of [
  'colorNameLocale',
  'showColorName',
  'showCanonicalKeyword',
  'nearestColorName',
  'nameMatchThreshold',
  'distanceMetric',
  'announceNearest',
  'colorDictionaries',
  'disabledColorDictionaries',
  'acceptColorNames',
  'nameAutocomplete',
  'nameMatching',
])
  WarColorPicker.createProperty(name, { attribute: false });
export type { ColorDictionary, NameMatch } from './war-color-picker-i18n-names-dictionary.js';
export { registerColorDictionary, unregisterColorDictionary, listColorDictionaries, getNameFor } from './war-color-picker-i18n-names-dictionary.js';
export { getNearestColorName, describeName, resolveColorName, suggestColorNames } from './war-color-picker-i18n-names-match.js';
