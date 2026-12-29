import { type WarDateTimePickerTimeError } from './time-rules.js';
import { type PropertyDeclarations } from 'lit';
import { DateTimePickerAnnouncePropertiesBase } from './date-time-picker-base-announce-properties.js';

/** Reads `bidi-isolation`: `auto`, `on`, `off`, or a bare attribute for on. */
function parseIsolationMode(value: string | null): boolean | 'auto' | 'on' | 'off' | 'unicode' | undefined {
  if (value === null) return undefined;
  return value === 'auto' || value === 'on' || value === 'off' || value === 'unicode' ? value : true;
}

/** Declares the clock input mode and popup height properties of the date-time picker. */
export class DateTimePickerClockPropertiesBase extends DateTimePickerAnnouncePropertiesBase {
  static override properties: PropertyDeclarations = {
    clockInputMode: { attribute: 'clock-input-mode', reflect: true },
    clockAriaLabel: { attribute: 'clock-aria-label' },
    showSteppers: { type: Boolean, attribute: 'show-steppers' },
    pointerCommit: { attribute: 'pointer-commit' },
    pointerCancel: { type: Boolean, attribute: 'pointer-cancel' },
    dialHitRadius: { type: Number, attribute: 'dial-hit-radius' },
    targetSize: { type: Number, attribute: 'target-size' },
    scrollPadding: { type: Number, attribute: 'scroll-padding' },
    popupCollision: { attribute: 'popup-collision' },
    forcedColorsAdjust: { attribute: 'forced-colors-adjust', reflect: true },
    highContrastTheme: {
      type: Boolean,
      attribute: 'high-contrast-theme',
      reflect: true,
    },
    stateIndicators: {
      type: Boolean,
      attribute: 'state-indicators',
      reflect: true,
    },
    showCurrentTimeMarker: {
      type: Boolean,
      attribute: 'show-current-time-marker',
    },
    popupLayout: { attribute: 'popup-layout' },
    segmentDirection: { attribute: 'segment-direction' },
    dayPeriodLabels: { attribute: false },
    segmentNavigation: { attribute: 'segment-navigation' },
    keyboardMode: { attribute: 'keyboard-mode' },
    selectOnFocus: { type: Boolean, attribute: 'select-on-focus' },
    textDir: { attribute: 'text-dir' },
    columnOrder: { attribute: 'column-order', reflect: true },
    mapErrors: { attribute: false },
    showTriggerIcon: { type: Boolean, attribute: 'show-trigger-icon' },
    triggerAriaLabel: { attribute: 'trigger-aria-label' },
    focusTrap: { type: Boolean, attribute: 'focus-trap' },
    whenAnchorHidden: { attribute: 'when-anchor-hidden' },
    editorMode: { type: Boolean, attribute: 'editor-mode' },
    commitOnTab: { type: Boolean, attribute: 'commit-on-tab' },
    escapeAction: { attribute: 'escape-action' },
    openOnEditStart: { type: Boolean, attribute: 'open-on-edit-start' },
    icons: { attribute: false },
    renderActionBar: { attribute: false },
    showColumnHeaders: { type: Boolean, attribute: 'show-column-headers' },
    columnLabels: { attribute: false },
    weekStrip: { type: Boolean, attribute: 'week-strip' },
    focusRingWidth: { type: Number, attribute: 'focus-ring-width' },
    focusRingOffset: { type: Number, attribute: 'focus-ring-offset' },
    focusVisibleOnly: {
      attribute: 'focus-visible-only',
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: boolean | undefined) =>
          value === false ? 'false' : null,
      },
    },
    highContrast: { type: Boolean, attribute: 'high-contrast', reflect: true },
    directionSource: { attribute: 'direction-source' },
    observeDirection: { type: Boolean, attribute: 'observe-direction' },
    bidiIsolation: { attribute: 'bidi-isolation', converter: parseIsolationMode },
    inputDir: { attribute: 'input-dir' },
    comparison: { type: Boolean },
    comparisonMode: { attribute: 'comparison-mode' },
    comparisonAlign: { attribute: 'comparison-align' },
    comparisonValue: { attribute: false },
    comparisonLabel: { attribute: 'comparison-label' },
    comparisonInputLayout: { attribute: 'comparison-input-layout' },
    comparisonSeparator: { attribute: 'comparison-separator' },
    backdrop: { type: Boolean },
    closeOnBackdropClick: {
      type: Boolean,
      attribute: 'close-on-backdrop-click',
    },
    zIndex: { type: Number, attribute: 'z-index' },
    showArrow: { type: Boolean, attribute: 'show-arrow' },
    arrowSize: { type: Number, attribute: 'arrow-size' },
    maxPopupHeight: { type: Number, attribute: 'max-popup-height' },
  };

  /** `clock` or `text`; text replaces the dial with labelled spinbuttons. */
  declare clockInputMode: 'clock' | 'text' | undefined;

  declare clockAriaLabel: string | undefined;

  /** Shows increase/decrease buttons beside the clock face. */
  declare showSteppers: boolean | undefined;

  /** When a pointer tap commits on the clock: on release (default) or on click. */
  declare pointerCommit: 'pointerup' | 'click' | undefined;

  /** Releasing outside the dial cancels the drag and restores the value. */
  declare pointerCancel: boolean | undefined;

  /** Radius of the hit area around each dial number, in dial units. */
  declare dialHitRadius: number | undefined;

  /** Minimum size of interactive targets in px; overrides `density`. */
  declare targetSize: number | undefined;

  /** Space kept clear at the list edges when scrolling an option into view, in px. */
  declare scrollPadding: number | undefined;

  declare popupCollision: 'flip' | 'shift' | 'none' | undefined;

  declare forcedColorsAdjust: 'auto' | 'none' | undefined;

  declare highContrastTheme: boolean | undefined;

  /** Marks selection with a check mark and the current time with a diamond. */
  declare stateIndicators: boolean | undefined;

  declare showCurrentTimeMarker: boolean | undefined;

  declare popupLayout: 'auto' | 'anchored' | 'sheet' | undefined;

  /** Reading order of the time segments: follow the locale (default), or force `ltr` or `rtl` inside any chrome. */
  declare segmentDirection: 'locale' | 'ltr' | 'rtl' | undefined;

  /** Locale-independent AM/PM text (same shape as `meridiemLabels`, which it overrides). */
  declare dayPeriodLabels: { am: string; pm: string } | undefined;

  /** In RTL, `visual` (default) makes the right arrow move right; `logical` makes it move to the next segment. */
  declare segmentNavigation: 'visual' | 'logical' | undefined;

  /** In RTL, arrow keys follow the screen (`visual`, default) or always mean next to the right (`logical`). */
  declare keyboardMode: 'visual' | 'logical' | undefined;

  /** Selects the segment text when a segment receives focus. */
  declare selectOnFocus: boolean | undefined;

  /** Order of the time columns: `match-segments` (default), `mirror` them, or `locale` to put AM/PM where the locale does. */
  declare columnOrder: 'match-segments' | 'mirror' | 'locale' | undefined;

  /** Replacement text or glyphs for the built-in icons. */
  declare icons: { trigger?: string; clear?: string; previous?: string; next?: string } | undefined;

  /** Replaces the action buttons; the context carries the actions to call. */
  declare renderActionBar:
    | ((actions: {
        accept: () => void;
        cancel: () => void;
        clear: () => void;
        now: () => void;
      }) => unknown)
    | undefined;

  /** Shows a heading above each stepper column. */
  declare showColumnHeaders: boolean | undefined;

  /** Heading text per column; the localized unit name by default. */
  declare columnLabels:
    Partial<Record<'hour' | 'minute' | 'second', string>> | undefined;

  /** Shows the clock toggle button of a popup picker (default true). */
  declare showTriggerIcon: boolean | undefined;

  /** Accessible name of the toggle button. */
  declare triggerAriaLabel: string | undefined;

  /** Keeps Tab inside the open popup. */
  declare focusTrap: boolean | undefined;

  /** `close` closes the popup when its anchor scrolls out of view; `keep` leaves it. */
  declare whenAnchorHidden: 'close' | 'keep' | undefined;

  /** Behaves as a cell editor: opens on start, Tab and Enter commit, Escape cancels. */
  declare editorMode: boolean | undefined;

  /** In editor mode, Tab commits the value before focus moves on (default true). */
  declare commitOnTab: boolean | undefined;

  /** In editor mode, what Escape does: `cancel` (default) or `commit`. */
  declare escapeAction: 'cancel' | 'commit' | undefined;

  /** In editor mode, opens the popup as soon as editing starts (default true). */
  declare openOnEditStart: boolean | undefined;

  /** Turns the current errors into the messages shown and reported; defaults to each error's own message. */
  declare mapErrors:
    ((errors: WarDateTimePickerTimeError[]) => string[]) | undefined;

  declare textDir: 'auto' | 'inherit' | undefined;

  /** Shows only the week holding the cursor; previous and next step seven days. */
  declare weekStrip: boolean | undefined;

  /** Focus ring thickness and offset in pixels (maps to --war-dtp-focus-width and -offset). */
  declare focusRingWidth: number | undefined;

  declare focusRingOffset: number | undefined;

  /** `false` draws the focus ring after a click too, not only for the keyboard. */
  declare focusVisibleOnly: boolean | undefined;

  /** Adds non-colour state cues: selected, today and disabled days differ by shape too. */
  declare highContrast: boolean | undefined;

  /** Where the layout direction comes from: the DOM (default) or the locale. */
  declare directionSource: 'dom' | 'locale' | undefined;

  /** Re-reads the direction when the document's dir attribute changes. */
  declare observeDirection: boolean | undefined;

  /** Isolates the input text so mixed-direction values do not reorder neighbours. */
  declare bidiIsolation: boolean | 'auto' | 'on' | 'off' | 'unicode' | undefined;

  declare inputDir: 'ltr' | 'rtl' | 'auto' | undefined;

  /** Derives a second range to compare the picked range with. */
  declare comparison: boolean | undefined;

  declare comparisonMode:
    'previousPeriod' | 'previousYear' | 'custom' | undefined;

  /** Year mode keeps the same calendar date or the same weekday. */
  declare comparisonAlign: 'date' | 'weekday' | undefined;

  /** The comparison range when the mode is custom. */
  declare comparisonValue: { start: string; end: string } | undefined;

  declare comparisonLabel: string | undefined;

  declare comparisonInputLayout: 'inline' | 'stacked' | 'hidden' | undefined;

  declare comparisonSeparator: string | undefined;

  /** Dims the page behind the popup and captures outside clicks. */
  declare backdrop: boolean | undefined;

  /** With a backdrop, a click on it closes the popup unless set to false. */
  declare closeOnBackdropClick: boolean | undefined;

  /** Stacking order of the popup. */
  declare zIndex: number | undefined;

  declare showArrow: boolean | undefined;

  declare arrowSize: number | undefined;

  /** Largest popup height in pixels; taller content scrolls inside. */
  declare maxPopupHeight: number | undefined;

  constructor() {
    super();
    this.clockInputMode = 'clock';
    this.pointerCommit = 'pointerup';
    this.pointerCancel = true;
    this.popupLayout = 'auto';
  }
}
