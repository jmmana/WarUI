/** Options of languages, formats and direction; all read by the lazy code. */
import type { WarPropertyLanguageSettings } from './language-types.js';

export interface PropertyGridLanguageOptions {
  /** Texts of this grid, over every registered bundle. */
  messages: WarPropertyLanguageSettings['messages'];
  /** Draws each text as its key, to find what can be translated. */
  showMessageKeys: boolean | undefined;
  /** The locales asked after `locale`; else its shorter tags and `en`. */
  fallbackLocales: readonly string[] | undefined;
  /** What a text that no locale has draws: nothing, or its key. */
  missingMessageStrategy: 'fallback' | 'key' | 'empty' | undefined;
  pluralRules: WarPropertyLanguageSettings['pluralRules'];
  /** `auto`: the `dir` around the grid, else the script of the locale. */
  layoutDirection: 'ltr' | 'rtl' | 'auto' | undefined;
  labelResolver: WarPropertyLanguageSettings['labelResolver'];
  /** Asked by `setLocale` of the API for a locale not loaded yet. */
  loadMessages: WarPropertyLanguageSettings['loadMessages'];
  numberFormatter: WarPropertyLanguageSettings['numberFormatter'];
  numberParser: WarPropertyLanguageSettings['numberParser'];
  /** `false` refuses Latin digits where the locale has its own. */
  acceptLatinDigits: boolean | undefined;
  /** The time zone dates are shown in; the stored instant does not change. */
  timeZone: string | undefined;
  calendar: string | undefined;
  dateParser: WarPropertyLanguageSettings['dateParser'];
  /** Indent of one level, in pixels. */
  indentSize: number | undefined;
  caretIcon: WarPropertyLanguageSettings['caretIcon'];
  /** `false` lets the direction of a value run into its neighbours. */
  bidiIsolation: boolean | undefined;
  /** Shows the invisible direction controls of a value. */
  revealBidiControls: boolean | undefined;
  valueRenderer: WarPropertyLanguageSettings['valueRenderer'];
  /** The narrowest either column gets, in pixels. */
  minColumnWidth: number | undefined;
  /** Keys by action; arrows are `InlineStart` and `InlineEnd`. */
  keyboardMap: WarPropertyLanguageSettings['keyboardMap'];
}
