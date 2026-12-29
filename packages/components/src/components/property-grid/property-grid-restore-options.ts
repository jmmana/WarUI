/** The options of the reset and revert actions. */
import type { WarPropertyPopupPlacement } from './popup-place.js';
import { PropertyGridForwardedApi } from './forwarded-api.js';
import type { WarPropertyLanguageSettings } from './language-types.js';
import type { WarPropertyGuardPrompt } from './guard-types.js';
import type {
  WarPropertySummaryEntry,
  WarPropertyDiffFormatter,
  WarPropertyInlineDiff,
  WarPropertyIndicator,
  WarPropertyIndicatorRenderer,
  WarPropertyModifiedFilter,
  WarPropertyResetAll,
} from './reset-types.js';

export abstract class PropertyGridRestoreOptions extends PropertyGridForwardedApi {
  /** Texts of this grid, over every registered bundle. */
  declare messages: WarPropertyLanguageSettings['messages'];
  /** Draws each text as its key, to find what can be translated. */
  declare showMessageKeys: boolean | undefined;
  /** The locales asked after `locale`; else its shorter tags and `en`. */
  declare fallbackLocales: readonly string[] | undefined;
  /** What a text that no locale has draws: nothing, or its key. */
  declare missingMessageStrategy: 'fallback' | 'key' | 'empty' | undefined;
  declare pluralRules: WarPropertyLanguageSettings['pluralRules'];
  /** `auto`: the `dir` around the grid, else the script of the locale. */
  declare layoutDirection: 'ltr' | 'rtl' | 'auto' | undefined;
  declare labelResolver: WarPropertyLanguageSettings['labelResolver'];
  /** Asked by `setLocale` of the API for a locale not loaded yet. */
  declare loadMessages: WarPropertyLanguageSettings['loadMessages'];
  declare numberFormatter: WarPropertyLanguageSettings['numberFormatter'];
  declare numberParser: WarPropertyLanguageSettings['numberParser'];
  /** `false` refuses Latin digits where the locale has its own. */
  declare acceptLatinDigits: boolean | undefined;
  /** The time zone dates are shown in; the stored instant does not change. */
  declare timeZone: string | undefined;
  declare calendar: string | undefined;
  declare dateParser: WarPropertyLanguageSettings['dateParser'];
  /** Indent of one level, in pixels. */
  declare indentSize: number | undefined;
  declare caretIcon: WarPropertyLanguageSettings['caretIcon'];
  /** `false` lets the direction of a value run into its neighbours. */
  declare bidiIsolation: boolean | undefined;
  /** Shows the invisible direction controls of a value. */
  declare revealBidiControls: boolean | undefined;
  declare valueRenderer: WarPropertyLanguageSettings['valueRenderer'];
  /** The narrowest either column gets, in pixels. */
  /** Where popovers open, in inline terms; `start` by default. */
  declare popupPlacement: WarPropertyPopupPlacement | undefined;
  /** Where the description tooltips open. */
  declare tooltipPlacement: WarPropertyPopupPlacement | undefined;
  /** `cell` moves between the name and the value with the side arrows. */
  declare navigationMode: 'row' | 'cell' | undefined;
  /** First column of the date picker, 0 (Sunday) to 6; else the locale's. */
  declare firstDayOfWeek: number | undefined;
  declare minColumnWidth: number | undefined;
  /** Keys by action; arrows are `InlineStart` and `InlineEnd`. */
  declare keyboardMap: WarPropertyLanguageSettings['keyboardMap'];

  /**
   * The reset button of a row. Unset, a changed row has it. Set, it goes to
   * the declared default and only rows away from it have it: `hover` shows it
   * on the hovered or focused row, `never` leaves the menu and the key.
   */
  declare showResetButton: 'hover' | 'always' | 'never' | undefined;
  /** A button on each dirty row that puts its original value back. */
  declare showRevertButton: boolean | undefined;
  /** Resets the focused row: `Control+Shift+Backspace`; `false` turns it off. */
  declare resetShortcut: string | false | undefined;
  /** `resetAll` and its toolbar button ask first, in a dialog or with this. */
  declare confirmReset: WarPropertyResetAll['confirm'];
  /**
   * Asks before `replaceData` drops unsaved changes, and before the page
   * closes with them. A plain assignment of `value` is not guarded.
   */
  declare guardUnsavedChanges: boolean | undefined;
  /** Asks in the place of the built-in dialog; it may answer later. */
  declare guardPrompt: WarPropertyGuardPrompt | undefined;
  /** Shows only the rows that changed, with their parents. */
  declare modifiedFilter: WarPropertyModifiedFilter | undefined;
  /** Handed to computed defaults as their third argument. */
  declare defaultContext: unknown;
  /**
   * `unset` takes the key away on reset instead of writing the default. Set
   * either way, a missing key shows its default.
   */
  declare resetMode: 'assignDefault' | 'unset' | undefined;
  /** The old value of a changed row: in a tooltip, struck or under it. */
  declare inlineDiff: WarPropertyInlineDiff | undefined;
  /** What `inlineDiff` compares with; `original` unset. */
  declare diffAgainst: 'original' | 'default' | undefined;
  /** Writes an old or new value; passwords never reach it. */
  declare diffFormatter: WarPropertyDiffFormatter | undefined;
  /** A panel that lists every pending change. */
  declare showChangeSummary: boolean | undefined;
  /** Where that panel goes; `bottom` unset. */
  declare changeSummaryPosition: 'bottom' | 'side' | 'popover' | undefined;
  /** The text of one entry of the summary. */
  declare summaryFormatter:
    ((entry: WarPropertySummaryEntry) => string) | undefined;
  /** `null` does not count as away from the default. */
  declare nullMeansDefault: boolean | undefined;
  /** Marks the keys that are set although they equal their default. */
  declare showExplicitDefaults: boolean | undefined;
  /** Parents say how many modified properties they hold. */
  declare propagateModifiedState: boolean | undefined;
  /** `equals` by type name, for properties without their own. */
  declare typeComparers:
    Record<string, (a: unknown, b: unknown) => boolean> | undefined;
  /**
   * `deep` (the default) compares content. `strict` compares with `===`;
   * against the original, objects, lists, dates and maps still by content.
   */
  declare defaultComparer: 'strict' | 'deep' | undefined;
  /** Numbers this close are the same value. */
  declare floatTolerance: number | undefined;
  /** Headings count their changed properties and offer to reset them. */
  declare showCategoryBadges: boolean | undefined;
  /** What the badge counts: `nonDefault` (the default), `dirty` or `both`. */
  declare categoryBadgeMode: 'nonDefault' | 'dirty' | 'both' | undefined;
  /** Marks rows away from their default; setting it replaces the usual marks. */
  declare nonDefaultIndicator: WarPropertyIndicator | undefined;
  /** Marks edited rows; setting it replaces the usual marks. */
  declare dirtyIndicator: WarPropertyIndicator | undefined;
  /** Extra content after the name of a row that changed. */
  declare indicatorRenderer: WarPropertyIndicatorRenderer | undefined;
}
