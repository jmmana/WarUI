import { defineFeatures } from '../../base/features.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { monthYearPickerStyles } from './month-year-picker-styles.js';
import { MONTH_YEAR_PICKER_PROPERTIES } from './month-year-picker-properties.js';
import { defineWarElement } from '../../base/registration.js';
import { MonthYearPickerRenderBase } from './month-year-picker-base-render.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import { handlePanelHold, isPanelHeld, isPanelMissing } from './month-year-picker-panel-loader.js';
import { _computePageStart } from './month-year-picker-mode-storage.js';

/**
 * Selects a month, year, month-year pair, quarter, half-year, or fiscal period.
 *
 * The single-selection calendar loads on demand. For server rendering of an
 * inline picker import `month-year-picker/full` on the server (the normal entry
 * renders no calendar there); the client may use either entry and hydrates.
 *
 * @tag war-month-year-picker
 * @fires war-value-change - Emitted when the selected period changes.
 * @fires war-mode-change - Emitted when the active selection mode changes.
 * @fires war-before-mode-change - Cancelable event fired before a mode change.
 * @fires war-mode-rejected - Emitted when a requested mode is not in allowedModes.
 * @fires war-view-year-change - Emitted when the displayed year changes without selecting.
 * @fires war-view-change - Emitted when the drill-down view changes.
 * @fires war-page-change - Emitted when the year/decade grid page changes.
 * @fires war-invalid-value - Emitted when an invalid value is supplied programmatically.
 * @fires war-invalid-input - Emitted when typed input cannot be parsed or is rejected.
 * @fires war-open - Emitted when the picker popup opens.
 * @fires war-close - Emitted when the picker popup closes.
 * @fires war-range-start-change - Emitted when the range start endpoint changes.
 * @fires war-range-change - Emitted when the in-progress or committed range changes.
 * @fires war-range-commit - Emitted when a complete or open range is committed.
 * @fires war-hover-range-change - Emitted when the hover/focus preview range changes.
 * @fires war-range-swapped - Emitted when reverse selection swaps start and end.
 * @fires war-range-rejected - Emitted when a range pick or setRange is rejected.
 * @fires war-range-clear - Emitted when clearRange() clears the range.
 * @fires war-panel-view-change - Emitted when a panel navigates in dual-panel mode.
 * @fires war-preset-select - Emitted when a range preset is applied.
 * @fires war-input-error - Emitted when a typed range input is invalid.
 * @fires war-range-drag-start - Emitted when pointer drag range selection starts.
 * @fires war-range-drag-end - Emitted when pointer drag range selection ends.
 * @fires war-selection-change - Emitted when the multi-selection array changes.
 * @fires war-max-reached - Emitted when maxSelections is reached in multiple mode.
 * @fires war-validate - Emitted when multi-selection validity changes.
 * @fires war-chip-remove - Emitted when a chip is dismissed in multiple mode.
 * @fires war-clear - Emitted when clearSelection() clears the multi-selection.
 * @fires war-bulk-change - Emitted when selectAll or period shortcuts modify the selection.
 * @fires war-navigate - Emitted when navigating years/pages in multiple mode.
 * @fires war-apply - Emitted when staged multi-selection changes are applied.
 * @fires war-cancel - Emitted when staged multi-selection changes are canceled.
 * @fires war-draft-change - Emitted when the staged multi-selection draft changes.
 * @fires war-preset-apply - Emitted when a multi-selection preset is applied.
 * @fires war-active-period-change - Emitted when the viewed activePeriod changes.
 * @fires war-focus-change - Emitted when the focused cell period changes.
 * @fires war-transition-start - Emitted when an animated view transition starts.
 * @fires war-transition-end - Emitted when an animated view transition ends.
 * @fires war-transition-cancel - Emitted when an animated view transition is interrupted.
 * @fires war-view-navigate - Emitted when paging previous/next in a view.
 * @csspart control - The input control container.
 * @csspart input - The text input element.
 * @csspart popup - The calendar grid popup panel.
 * @csspart header - The navigation header bar.
 * @csspart grid - The period selection grid.
 * @csspart cell - An individual selectable cell in the grid.
 * @csspart switcher - The built-in mode switcher bar.
 */
export class WarMonthYearPicker extends MonthYearPickerRenderBase {
  /** Loaded when one of their properties is set; `month-year-picker/full` loads all. */
  static override features = defineFeatures({
    form: {
      props: { name: '', required: false },
      load: () => import('./features/form.js'),
    },
    editable: {
      props: { editable: false },
      load: () => import('./features/editable.js'),
    },
    panel: {
      props: { open: false, inline: false },
      load: () => import('./features/panel.js'),
    },
    multi: {
      props: { selectionMode: 'single' },
      load: () => import('./features/multi.js'),
    },
    range: {
      props: {
        selectionMode: 'single',
        rangeValue: undefined,
        presets: null,
        showInputs: false,
      },
      load: () => import('./features/range.js'),
    },
  });

  static readonly suffix = 'month-year-picker';

  static override styles = [
    WarKitElement.styles as never,
    monthYearPickerStyles,
  ];

  static override properties = MONTH_YEAR_PICKER_PROPERTIES;

  constructor() {
    super();
    const nowYear = this._now().getFullYear();
    this.viewYear = nowYear;
    this._infiniteStartYear = nowYear - 2;
    this._infiniteEndYear = nowYear + 2;
    this._pageStartYear = _computePageStart(getMonthYearPickerHost(this), nowYear, 12);
    this._decadeStartYear = Math.floor(nowYear / 100) * 100;
    this._rightPanelYear = nowYear + 1;
    this._rightPageStartYear = this._pageStartYear + 12;
    this._centuryStartYear = Math.floor(nowYear / 1000) * 1000;
  }

  /**
   * Holds the first update until a server painted calendar can hydrate. Where
   * the server painted none, hydrates that and draws again in the same turn, so
   * `updateComplete` does not resolve in between.
   */
  protected override scheduleUpdate(): void | Promise<unknown> {
    const host = getMonthYearPickerHost(this);
    if (isPanelHeld(host))
      return handlePanelHold(host).then(() => super.scheduleUpdate());
    const isMissing = isPanelMissing(host);
    void super.scheduleUpdate();
    if (!isMissing) return;
    this.requestUpdate();
    void super.scheduleUpdate();
  }
}

defineWarElement('month-year-picker', WarMonthYearPicker);

declare global {
  interface HTMLElementTagNameMap {
    'war-month-year-picker': WarMonthYearPicker;
  }
}
