import { DateTimePickerValuePropertiesBase } from './date-time-picker-base-value-properties.js';
import { DateTimePickerPopupPropertiesBase } from './date-time-picker-base-popup-properties.js';
import { DateTimePickerLabelsPropertiesBase } from './date-time-picker-base-labels-properties.js';
import { DateTimePickerInputPropertiesBase } from './date-time-picker-base-input-properties.js';
import { DateTimePickerAnnouncePropertiesBase } from './date-time-picker-base-announce-properties.js';
import { DateTimePickerClockPropertiesBase } from './date-time-picker-base-clock-properties.js';
import { DateTimePickerPositionPropertiesBase } from './date-time-picker-base-position-properties.js';
import { DateTimePickerComparePropertiesBase } from './date-time-picker-base-compare-properties.js';
import { DateTimePickerSelectionPropertiesBase } from './date-time-picker-base-selection-properties.js';
import { DateTimePickerCatalogueBase } from './date-time-picker-base-catalogue.js';
import { eventCatalogueFeature } from './events/triggers.js';
import { type CSSResultGroup } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { type WarDateTimePickerDisabledRange, type WarDateTimePickerRuleCode } from './day-rules.js';
import { type WarDateTimePickerDisabledTime, type WarDateTimePickerTimeUnit } from './constraints.js';
import type { WarDateTimePickerFormatStyle, WarDateTimePickerHeaderFormats, WarDateTimePickerShorthands } from './text-formats.js';
import type { WarDateTimePickerEdgeAdvance, WarDateTimePickerIncompleteOnClose, WarDateTimePickerReselectMode, WarDateTimePickerRangeValidator, WarDateTimePickerReversePolicy } from './range-extras.js';
import { extraPickerStyles } from './more-styles.js';
import { en as dateTimePickerEnglish } from '@warlockcode/warui-core/i18n/messages/date-time-picker';
import { registerMessages } from '../../base/messages.js';
import type { WarDateTimePickerEndBoundary, WarDateTimePickerRangeAdapter, WarDateTimePickerValueShape } from './range-shape.js';
import type { WarDateTimePickerPeriod, WarDateTimePickerRangeGranularity, WarDateTimePickerRetailCalendar } from './range-granularity.js';
import type { WarDateTimePickerRangeTimes, WarDateTimePickerTimePrecision, WarDateTimePickerTimeViolation } from './range-time.js';
import { type WarDateTimePickerCompareMode, type WarDateTimePickerNamedRange, type WarDateTimePickerOverlapPolicy } from './range-compare.js';
import type { WarDayCategory, WarDayMeta, WarHeatmapOptions } from './range-annotations.js';
import type { WarDateTimePickerCommand, WarDateTimePickerKeyBindings } from './keymap.js';
import { type WarDateTimePickerRange } from './range-selection.js';
import type { WarDateTimePickerKeyCommandEvent } from './key-command.js';
import type { WarDateTimePickerKeyBindingIssue } from './keymap-validate.js';
import type { WarDateTimePickerPreset } from './presets.js';
import type { WarDateTimePickerMessages } from './strings.js';
import { type WarDateTimePickerAsyncValidator, type WarDateTimePickerShowValidation, type WarDateTimePickerValidator } from './validation.js';
import { getDateTimePickerHost } from './date-time-picker-host.js';
import { getPanelLoad, handlePanelHold, isPanelHeld } from './date-time-picker-panel-loader.js';
import { getThemeHold, THEME_OPTIONS } from './date-time-picker-theme-loader.js';
import { defineFeatures, loadFeature } from '../../base/features.js';
import { dateTimePickerFieldAndPanelStyles } from './date-time-picker-field-and-panel-styles.js';
import { requiredLabelStyles } from '../../base/required-mark-styles.js';

registerMessages('date-time-picker', 'en', dateTimePickerEnglish);
export type {
  WarDateTimePickerDisabledTime,
  WarDateTimePickerFormatStyle,
  WarDateTimePickerHeaderFormats,
  WarDateTimePickerRangeValidator,
  WarDateTimePickerReversePolicy,
  WarDateTimePickerReselectMode,
  WarDayMeta,
  WarDayCategory,
  WarHeatmapOptions,
  WarDateTimePickerCompareMode,
  WarDateTimePickerNamedRange,
  WarDateTimePickerOverlapPolicy,
  WarDateTimePickerTimePrecision,
  WarDateTimePickerRangeTimes,
  WarDateTimePickerTimeViolation,
  WarDateTimePickerPeriod,
  WarDateTimePickerRangeGranularity,
  WarDateTimePickerRetailCalendar,
  WarDateTimePickerEdgeAdvance,
  WarDateTimePickerIncompleteOnClose,
  WarDateTimePickerValueShape,
  WarDateTimePickerEndBoundary,
  WarDateTimePickerRangeAdapter,
  WarDateTimePickerShorthands,
  WarDateTimePickerTimeUnit,
};

export type { WarDateTimePickerAnnouncement, WarDateTimePickerAnnouncementType, WarDateTimePickerAnnouncer } from './announcement.js';
export type { WarDateTimePickerPreset, WarDateTimePickerMessages };
export type {
  WarDateTimePickerAsyncValidator,
  WarDateTimePickerCommand,
  WarDateTimePickerDisabledRange,
  WarDateTimePickerKeyBindings,
  WarDateTimePickerKeyBindingIssue,
  WarDateTimePickerKeyCommandEvent,
  WarDateTimePickerRange,
  WarDateTimePickerRuleCode,
  WarDateTimePickerShowValidation,
  WarDateTimePickerValidator,
};

export type { WarDateTimePickerPlacement, WarDateTimePickerCollisionPadding } from './date-time-picker-popup-position.js';
export type { DateTimeMode, PickerVariant, DatetimeLayout, SubmitFormat } from './date-time-picker-option-types.js';
export type { WarDateTimePickerOffsetLabelFormat, WarDateTimePickerZoneMessageKey } from './date-time-picker-time-zones.js';

/**
 * Date and time picker. This area provides the value model: controlled and uncontrolled values,
 * value types, normalization, commit workflow, invalid state and form participation.
 *
 * The calendar and time panel load on demand. For server rendering import
 * `date-time-picker/full` on the server (the normal entry renders no calendar
 * there); the client may use either entry and hydrates without a jump.
 * @tag war-date-time-picker
 * @attr {string} default-value - Initial value of an uncontrolled picker (a string).
 * @attr {string} value-type - Value type: auto, date, iso, epoch, plain-date, plain-time or adapter.
 * @attr {string} emit-as - Emitted type: mirror (default) or any value type.
 * @attr {string} mode - date, time or datetime.
 * @attr {boolean} plain-values - Emit zone-free plain values for the mode.
 * @attr {string} iso-format - ISO output: utc, local, offset or date.
 * @attr {string} iso-precision - ISO output precision: minute, second or millisecond.
 * @attr {string} epoch-unit - Epoch unit: ms or s.
 * @attr {string} time-zone - IANA zone, UTC or local.
 * @attr {string} overlap - Repeated wall time policy: earlier or later.
 * @attr {string} precision - Finest unit kept: day, minute, second or millisecond.
 * @attr {string} precision-mode - truncate or round.
 * @attr {number} minute-step - Minute step used by precision normalization.
 * @attr {string} min - Minimum value (a string in the value type).
 * @attr {string} max - Maximum value (a string in the value type).
 * @attr {string} out-of-range - clamp or reject.
 * @attr {string} commit-on - input (every parseable value commits) or explicit.
 * @attr {boolean} normalize-on-receive - Emit one change when a received value is normalized.
 * @attr {string} default-time - Time applied when a date is picked without a prior time.
 * @attr {boolean} preserve-time-on-date-change - Keep the time when the date changes (default true).
 * @attr {string} equality-granularity - Granularity used to suppress equal emissions.
 * @attr {string} external-update-policy - overwrite, defer or ignore while editing.
 * @attr {string} submit-format - Form value: value, iso, date or epoch.
 * @attr {string} empty-submit - omit or empty: what an empty value submits.
 * @attr {string} name - Form field name.
 * @attr {boolean} disabled - Disable the control.
 * @attr {boolean} readonly - Show the value but block edits.
 * @attr {boolean} required - A value is required.
 * @attr {boolean} clearable - Show a clear button.
 * @attr {string} label - Visible label of the field.
 * @attr {boolean} suppress-announcements - Drops every live announcement; `onAnnounce` and `announcer` are properties.
 * @attr {string} description - Helper text linked to the field with aria-describedby.
 * @attr {boolean} invalid - Marks the field invalid, for application-side validation.
 * @attr {string} placeholder - Placeholder text.
 * @attr {boolean} dev-warnings - Log development warnings (default true).
 * @fires {CustomEvent<{value: unknown, previousValue: unknown, source: string}>} war-value-input - A parseable intermediate value.
 * @fires {CustomEvent<{value: unknown, previousValue: unknown, source: string}>} war-value-change - A committed value that differs from the last one.
 * @fires {CustomEvent<{text: string, reason: string}>} war-invalid - The text cannot become a value.
 * @fires {CustomEvent<{value: {start: string, end: string}}>} war-before-commit - Cancelable; fires before a complete range is committed.
 * @fires {CustomEvent<{start: string, end: string} | null>} war-range-preview - The tentative range of a half-picked range changed; null when it ends.
 * @fires {CustomEvent<{serverToday: string, clientToday: string, reconciled: boolean}>} war-hydrate-reconcile - After hydration of server markup that carried data-ssr-today.
 * @fires {CustomEvent<{attempted: unknown, bound: string, limit: unknown, policy: string}>} war-range-violation - A value broke min or max.
 * @fires {CustomEvent<{value: string[], added: string[], removed: string[], source: string}>} war-dates-change - The multiple selection changed.
 * @fires {CustomEvent<{value: unknown, source: string, mode: string, setValue: (value: unknown) => void}>} war-before-selection-change - Cancelable; fired before a selection is applied.
 * @fires {CustomEvent<{max: number, day: string}>} war-max-selections-reached - A date was refused or replaced because of maxSelections.
 * @fires {CustomEvent<{placement: string}>} war-placement-change - The popup took a side after collision handling.
 * @fires {CustomEvent<{selection: string, reason: string}>} war-selection-mode-change - Ctrl/Cmd-click upgraded single selection to multiple, or `modeSwitchPolicy` applied a change of kind (then also `previousSelection`, `value` and `previousValue`).
 * @fires {CustomEvent<{type: string}>} war-value-type-resolved - Auto type detection resolved.
 * @fires {CustomEvent<{pendingText: string, pendingValue: unknown, incoming: unknown, policy: string}>} war-external-update-conflict - The host set a value while the user was editing.
 * @fires {CustomEvent<void>} war-reset-request - A form reset asked a controlled picker to reset.
 * @slot start-adornment - Content at the reading start of the field.
 * @slot end-adornment - Content at the reading end of the field.
 * @csspart base - Wrapper of the input and the clear button.
 * @csspart input - The text input.
 * @csspart clear - The clear button.
 * @csspart description - The helper text.
 * @csspart badge - The count badge of a day.
 * @csspart indicators - The dots of a day.
 * @csspart indicator - One dot.
 * @slot header - Content above the calendar header.
 * @slot navigation - Replaces the previous, title and next controls.
 * @slot footer - Content below the calendar.
 * @fires {CustomEvent<{viewDate: string, view: string}>} war-calendar-update - The state of slotted header, navigation or footer content changed.
 */
export class WarDateTimePicker extends DateTimePickerCatalogueBase {
  static readonly formAssociated = true;

  /** @internal */
  formError = '';

  /** A form's message, shown instead of the field's own ones; '' removes it. */
  setFormError(message: string): void {
    this.formError = message;
    this.requestUpdate();
  }

  /** Announces a message of the app, through the same channel as the picker's own. */
  async sendAnnouncement(message: string): Promise<void> {
    const speech = await loadFeature<typeof import('./features/announcer.js')>(this, 'announcer');
    await speech?.handleSay(getDateTimePickerHost(this), message);
  }

  /** Loaded when one of their properties is set; `date-time-picker/full` loads all. */
  static override features = defineFeatures({
    direction: { props: ['directionSource', 'observeDirection', 'bidiIsolation', 'icons', 'iconMirror'], load: () => import('./features/direction.js') },
    theme: {
      props: THEME_OPTIONS,
      load: () => import('./features/theme.js'),
    },
    announcer: {
      props: {
        onAnnounce: undefined,
        announcer: undefined,
        suppressAnnouncements: undefined,
        announcementDebounceMs: undefined,
        monthDropdown: undefined,
        yearDropdown: undefined,
      },
      load: () => import('./features/announcer.js'),
    },
    modal: { props: { modalPopup: undefined }, load: () => import('./features/modal-popup.js') },
    panel: {
      props: { open: false, display: 'popup', mountStrategy: undefined },
      load: () => import('./features/panel.js'),
    },
    events: eventCatalogueFeature,
    timePanel: { props: {}, load: () => import('./features/time-panel.js') },
    rangeBand: { props: {}, load: () => import('./features/range-band.js') },
    zones: {
      props: {
        displayTimeZone: undefined,
        valueTimeZone: undefined,
        valueMode: undefined,
        showOffsetLabel: undefined,
        offsetLabelFormat: undefined,
        showZoneSelector: undefined,
        zoneChangePolicy: undefined,
        allowZoneInInput: undefined,
        timeZoneProvider: undefined,
        timeZoneFallback: undefined,
        gapPolicy: undefined,
        overlapPolicy: undefined,
      },
      load: () => import('./features/zones.js'),
    },
    compare: {
      props: {
        showCompareToggle: undefined,
        compareEnabled: undefined,
        compareMode: undefined,
        compareValue: undefined,
        multipleRanges: undefined,
        ranges: undefined,
        combinedApply: undefined,
        comparisonInputLayout: undefined,
      },
      load: () => import('./features/compare.js'),
    },
    presets: {
      props: {
        presets: undefined,
        presetLayout: undefined,
        presetPlacement: undefined,
        pinnablePresets: undefined,
        presetDropdownLabel: undefined,
        presetTemplate: undefined,
        presetHints: undefined,
        presetBuilder: undefined,
        presetApply: undefined,
        presetCompact: undefined,
      },
      load: () => import('./features/presets.js'),
    },
  });
  static override properties = {
    ...DateTimePickerValuePropertiesBase.properties,
    ...DateTimePickerPopupPropertiesBase.properties,
    ...DateTimePickerLabelsPropertiesBase.properties,
    ...DateTimePickerInputPropertiesBase.properties,
    ...DateTimePickerAnnouncePropertiesBase.properties,
    ...DateTimePickerClockPropertiesBase.properties,
    ...DateTimePickerPositionPropertiesBase.properties,
    ...DateTimePickerComparePropertiesBase.properties,
    ...DateTimePickerSelectionPropertiesBase.properties,
    ...DateTimePickerCatalogueBase.properties,
  };

  /** An open or inline picker is ready once its panel is drawn. */
  protected override async getUpdateComplete(): Promise<boolean> {
    const done = await super.getUpdateComplete();
    const load = getPanelLoad(getDateTimePickerHost(this));
    if (!load) return done;
    await load;
    return super.getUpdateComplete();
  }

  static override styles: CSSResultGroup = [
    WarElement.styles,
    dateTimePickerFieldAndPanelStyles,
    extraPickerStyles,
    requiredLabelStyles,
  ];
  /**
   * Holds the first update until the theme of a themed picker is here, and the
   * panel code of a server painted panel.
   * @exception Core exception: hydrating without the panel code would not match the server markup.
   */
  protected override scheduleUpdate(): void | Promise<unknown> {
    const host = getDateTimePickerHost(this);
    const theme = getThemeHold(host);
    const panel = isPanelHeld(host);
    if (!theme && !panel) return super.scheduleUpdate();
    return Promise.all([theme, panel && handlePanelHold(host)]).then(() =>
      super.scheduleUpdate(),
    );
  }

  constructor() {
    super();
    this.addEventListener('war-close', this.onOverlayClose);
  }
}
defineWarElement('date-time-picker', WarDateTimePicker);
