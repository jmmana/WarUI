import { _headerTitle, _renderSwitcher, _renderNavIcon, _renderTodayFooter } from './month-year-picker-render-chrome.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import type { WarMonthYearPickerTemplateResult } from './month-year-picker-model.js';
import { nothing } from 'lit';
import type { WarMonthYearPickerIconRenderFn } from './month-year-picker-nav.js';
import { _renderHeader } from './month-year-picker-render-header.js';
import { _renderYearList, _renderMultiPanels } from './month-year-picker-render-panels.js';
import { _renderGrid } from './month-year-picker-render-grid.js';
import { render } from './month-year-picker-render-root.js';
import { MonthYearPickerGridBase } from './month-year-picker-base-grid.js';

/** Holds the header, switcher, footer, year list, panels and grid rendering of the month-year picker. */
export abstract class MonthYearPickerRenderBase extends MonthYearPickerGridBase {
  protected _headerTitle(): string {
    return _headerTitle(getMonthYearPickerHost(this));
  }

  protected _renderSwitcher():
    WarMonthYearPickerTemplateResult | typeof nothing {
    return _renderSwitcher(getMonthYearPickerHost(this));
  }

  protected _renderNavIcon(
    custom: WarMonthYearPickerIconRenderFn | string | null,
    fallback: string,
  ): WarMonthYearPickerTemplateResult {
    return _renderNavIcon(getMonthYearPickerHost(this), custom, fallback);
  }

  protected _renderHeader(): WarMonthYearPickerTemplateResult | typeof nothing {
    return _renderHeader(getMonthYearPickerHost(this));
  }

  protected _renderTodayFooter():
    WarMonthYearPickerTemplateResult | typeof nothing {
    return _renderTodayFooter(getMonthYearPickerHost(this));
  }

  protected _renderYearList(): WarMonthYearPickerTemplateResult {
    return _renderYearList(getMonthYearPickerHost(this));
  }

  protected _renderMultiPanels(
    panelCount: number,
  ): WarMonthYearPickerTemplateResult {
    return _renderMultiPanels(getMonthYearPickerHost(this), panelCount);
  }

  protected _renderGrid(): WarMonthYearPickerTemplateResult {
    return _renderGrid(getMonthYearPickerHost(this));
  }

  protected override render(): WarMonthYearPickerTemplateResult {
    return render(getMonthYearPickerHost(this));
  }
}
