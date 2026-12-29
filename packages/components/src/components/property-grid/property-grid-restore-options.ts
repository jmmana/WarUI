/** The options of the reset and revert actions. */
import { PropertyGridForwardedApi } from './forwarded-api.js';
import type { PropertyGridLanguageOptions } from './property-grid-language-options.js';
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

/** The language options add no code to the class. */
export interface PropertyGridRestoreOptions extends PropertyGridLanguageOptions {}

export abstract class PropertyGridRestoreOptions extends PropertyGridForwardedApi {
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
