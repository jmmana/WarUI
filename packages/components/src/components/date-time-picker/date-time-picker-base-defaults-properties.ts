import { parseList } from './date-time-picker-text-parsing.js';
import { type WarDateTimePickerRange } from './range-selection.js';
import { type WarDateTimePickerPreset } from './presets.js';
import { type WarDateTimePickerMessages } from './strings.js';
import { type WarDateTimePickerCellContext, type WarDateTimePickerBadge, type WarDateTimePickerIndicator, type WarDateTimePickerIndicatorCategory } from './cell-content.js';
import { type PropertyDeclarations } from 'lit';
import { DateTimePickerSelectionPropertiesBase } from './date-time-picker-base-selection-properties.js';

/** Declares the default selection, picker-only and native fallback properties of the date-time picker. */
export class DateTimePickerDefaultsPropertiesBase extends DateTimePickerSelectionPropertiesBase {
  static override properties: PropertyDeclarations = {
    presets: { attribute: 'presets', converter: { fromAttribute: parseList } },
    presetLayout: { attribute: 'preset-layout' },
    presetApply: { attribute: 'preset-apply' },
    presetExcludeToday: { type: Boolean, attribute: 'preset-exclude-today' },
    presetCompact: { type: Boolean, attribute: 'preset-compact' },
    presetBuilder: { type: Boolean, attribute: 'preset-builder' },
    presetHints: { type: Boolean, attribute: 'preset-hints' },
    presetValueMode: { attribute: 'preset-value-mode' },
    relativeValue: { attribute: 'relative-value' },
    presetUrlParam: { attribute: 'preset-url-param' },
    uiLocale: { attribute: 'ui-locale' },
    fallbackLocale: { attribute: 'fallback-locale' },
    messages: { attribute: false },
    loadMessages: { attribute: false },
    numberingSystem: { attribute: 'numbering-system' },
    secondaryCalendar: { attribute: 'secondary-calendar' },
    highlightWeekends: { type: Boolean, attribute: 'highlight-weekends' },
    relativeLabel: { type: Boolean, attribute: 'relative-label' },
    localizedUi: { type: Boolean, attribute: 'localized-ui' },
    appearance: { reflect: true },
    size: { reflect: true },
    density: { reflect: true },
    colorScheme: { attribute: 'color-scheme', reflect: true },
    accent: { reflect: true },
    unstyled: { type: Boolean, reflect: true },
    noAnimation: { type: Boolean, attribute: 'no-animation', reflect: true },
    classNames: { attribute: false },
    slotStyles: { attribute: false },
    dayStyle: { attribute: false },
    renderDayCell: { attribute: false },
    getCellDescription: { attribute: false },
    dayBadges: { attribute: false },
    badgeMax: { type: Number, attribute: 'badge-max' },
    hideZeroBadges: { type: Boolean, attribute: 'hide-zero-badges' },
    dayIndicators: { attribute: false },
    indicatorCategories: { attribute: false },
    maxIndicators: { type: Number, attribute: 'max-indicators' },
    indicatorPosition: { attribute: 'indicator-position' },
    swipeNavigation: { type: Boolean, attribute: 'swipe-navigation' },
    swipeDismiss: { type: Boolean, attribute: 'swipe-dismiss' },
    dragSelect: { type: Boolean, attribute: 'drag-select' },
    pickerStyle: { attribute: 'picker-style' },
    wheelLoop: { type: Boolean, attribute: 'wheel-loop' },
    headerWheel: { type: Boolean, attribute: 'header-wheel' },
    pickerOnly: { type: Boolean, attribute: 'picker-only' },
    nativeFallback: { attribute: 'native-fallback' },
    backButtonCloses: { type: Boolean, attribute: 'back-button-closes' },
    mobileOverrides: { attribute: false },
    wheelOpen: { state: true },
    customOpen: { state: true },
    staged: { state: true },
    coarse: { state: true },
    defaultSelectedDates: { attribute: false },
    selectionOrder: { attribute: 'selection-order' },
    maxSelections: { type: Number, attribute: 'max-selections' },
    minSelections: { type: Number, attribute: 'min-selections' },
    maxSelectionsBehavior: { attribute: 'max-selections-behavior' },
    allowDeselect: { type: Boolean, attribute: 'allow-deselect' },
    modifierSelection: { type: Boolean, attribute: 'modifier-selection' },
    allowModifierUpgrade: {
      type: Boolean,
      attribute: 'allow-modifier-upgrade',
    },
    modifierPlatform: { attribute: 'modifier-platform' },
    multiSerialization: { attribute: 'multi-serialization' },
    multiSeparator: { attribute: 'multi-separator' },
    sortOnSubmit: { attribute: false },
    rangeValue: { attribute: false },
    defaultRangeValue: { attribute: false },
    rangeSeparator: { attribute: 'range-separator' },
    startLabel: { attribute: 'start-label' },
    endLabel: { attribute: 'end-label' },
    minRangeLength: { type: Number, attribute: 'min-range-length' },
    maxRangeLength: { type: Number, attribute: 'max-range-length' },
    rangeUnit: { attribute: 'range-unit' },
    allowDisabledInRange: {
      type: Boolean,
      attribute: 'allow-disabled-in-range',
    },
    allowOpenRange: { type: Boolean, attribute: 'allow-open-range' },
  };

  declare defaultSelectedDates: string[] | undefined;

  declare selectionOrder: 'chronological' | 'pick-order' | undefined;

  declare maxSelections: number | undefined;

  declare minSelections: number | undefined;

  declare maxSelectionsBehavior: 'block' | 'replace-oldest' | undefined;

  /** Choosing the selected date again clears it (single and period modes). */
  declare allowDeselect: boolean | undefined;

  /** Shift and Ctrl/Cmd gestures with pointer and keyboard. */
  declare modifierSelection: boolean | undefined;

  declare allowModifierUpgrade: boolean | undefined;

  declare modifierPlatform: 'mac' | 'other' | undefined;

  declare multiSerialization: 'repeated' | 'joined' | undefined;

  declare multiSeparator: string | undefined;

  declare sortOnSubmit: boolean | undefined;

  declare rangeValue: WarDateTimePickerRange | undefined;

  declare defaultRangeValue: WarDateTimePickerRange | undefined;

  declare rangeSeparator: string | undefined;

  declare startLabel: string | undefined;

  declare endLabel: string | undefined;

  declare minRangeLength: number | undefined;

  declare maxRangeLength: number | undefined;

  declare rangeUnit: 'days' | 'nights' | undefined;

  declare allowDisabledInRange: boolean | undefined;

  declare allowOpenRange: boolean | undefined;

  /** Quick choices: expressions such as `last:7:day`, or preset objects. */
  declare presets: (string | WarDateTimePickerPreset)[] | undefined;

  declare presetLayout: 'side' | 'footer' | 'hidden' | undefined;

  declare presetApply: 'immediate' | 'staged' | undefined;

  declare presetExcludeToday: boolean | undefined;

  declare presetCompact: boolean | undefined;

  declare presetBuilder: boolean | undefined;

  declare presetHints: boolean | undefined;

  declare presetValueMode: 'absolute' | 'relative' | undefined;

  /** The rolling expression kept in relative mode. */
  declare relativeValue: string | undefined;

  /** Query-string parameter that mirrors the relative expression. */
  declare presetUrlParam: string | undefined;

  /** Language of the interface text, when it differs from the date format. */
  declare uiLocale: string | undefined;

  declare fallbackLocale: string | undefined;

  /** Replaces interface text by key. */
  declare messages: WarDateTimePickerMessages | undefined;

  /** Loads a locale pack the first time its language is used. */
  declare loadMessages:
    ((locale: string) => Promise<WarDateTimePickerMessages>) | undefined;

  declare numberingSystem: string | undefined;

  declare secondaryCalendar: string | undefined;

  declare highlightWeekends: boolean | undefined;

  declare relativeLabel: boolean | undefined;

  /** Translates buttons and ARIA labels from the locale's catalog. */
  declare localizedUi: boolean | undefined;

  declare appearance: 'outlined' | 'filled' | 'borderless' | undefined;

  declare size: 'sm' | 'md' | 'lg' | undefined;

  declare density: 'compact' | 'comfortable' | 'spacious' | 'touch' | 'auto' | undefined;

  declare colorScheme: 'light' | 'dark' | 'auto' | undefined;

  /** Hex colour of the selection; the text colour is chosen for contrast. */
  declare accent: string | undefined;

  declare unstyled: boolean | undefined;

  declare noAnimation: boolean | undefined;

  /** Extra part names and classes by part. */
  declare classNames: Record<string, string> | undefined;

  /** Inline CSS declarations by part. */
  declare slotStyles: Record<string, string> | undefined;

  /**
   * Replaces the content of a day cell; return text, a node or a Lit template.
   * Without it, a child with `slot="day-yyyy-MM-dd"` replaces that day.
   */
  declare renderDayCell:
    ((context: WarDateTimePickerCellContext) => unknown) | undefined;

  /** Extra accessible description of a day, such as its price. */
  declare getCellDescription:
    ((context: WarDateTimePickerCellContext) => string) | undefined;

  declare dayBadges: WarDateTimePickerBadge[] | undefined;

  declare badgeMax: number | undefined;

  declare hideZeroBadges: boolean | undefined;

  declare dayIndicators: WarDateTimePickerIndicator[] | undefined;

  declare indicatorCategories: WarDateTimePickerIndicatorCategory[] | undefined;

  declare maxIndicators: number | undefined;

  declare indicatorPosition: 'bottom' | 'top' | 'corner' | undefined;

  declare dayStyle:
    ((date: Date) => { part?: string; style?: string } | undefined) | undefined;

  declare swipeNavigation: boolean | undefined;

  declare swipeDismiss: boolean | undefined;

  declare dragSelect: boolean | undefined;

  declare pickerStyle: 'calendar' | 'wheel' | undefined;

  declare wheelLoop: boolean | undefined;

  declare headerWheel: boolean | undefined;

  /** No on-screen keyboard: the field only opens the picker. */
  declare pickerOnly: boolean | undefined;

  /** `auto` uses the platform input on touch devices when it can express the rules. */
  declare nativeFallback: 'auto' | 'never' | undefined;

  declare backButtonCloses: boolean | undefined;

  /** Property values applied only while the mobile layout is active. */
  declare mobileOverrides: Record<string, unknown> | undefined;

  declare protected wheelOpen: boolean;

  declare protected customOpen: boolean;

  declare protected staged: string | undefined;

  declare protected coarse: boolean;

  constructor() {
    super();

  }
}
