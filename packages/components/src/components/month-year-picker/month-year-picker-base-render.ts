import { _renderNavIcon } from './month-year-picker-render-chrome.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import type { WarMonthYearPickerTemplateResult } from './month-year-picker-model.js';
import type { WarMonthYearPickerIconRenderFn } from './month-year-picker-nav.js';
import { render } from './month-year-picker-render-root.js';
import { MonthYearPickerGridBase } from './month-year-picker-base-grid.js';

/** Holds the header, switcher, footer, year list, panels and grid rendering of the month-year picker. */
export abstract class MonthYearPickerRenderBase extends MonthYearPickerGridBase {

  protected _renderNavIcon(
    custom: WarMonthYearPickerIconRenderFn | string | null,
    fallback: string,
  ): WarMonthYearPickerTemplateResult {
    return _renderNavIcon(getMonthYearPickerHost(this), custom, fallback);
  }

  protected override render(): WarMonthYearPickerTemplateResult {
    return render(getMonthYearPickerHost(this));
  }
}
