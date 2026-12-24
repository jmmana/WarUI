import { TimePanelColumnKeys } from '../date-time-picker/time-panel-column-keys.js';
import { parseDigits } from './time-digits.js';
import { handleDecorate } from './time-aria.js';
import { TimeScroll } from './time-scroll.js';
import type { WarDatePicker } from './war-date-picker.js';

/** Keyboard of the columns and the focus inside the panel. */
export class TimeInput {
  private readonly columns: TimePanelColumnKeys;
  private hasColumns = false;
  private readonly scroll: TimeScroll;

  constructor(
    private readonly host: WarDatePicker,
    handleBlocked: () => void,
  ) {
    this.scroll = new TimeScroll(host);
    this.columns = new TimePanelColumnKeys({
      hostElement: host,
      options: () => ({
        wrapNavigation: true,
        pageSize: 5,
        typeaheadTimeout: host.typeAheadTimeout,
      }),
      emit: () => undefined,
      handleBlockedMatch: handleBlocked,
      getLatinText: parseDigits,
    } as never);
  }

  handleDisconnect(): void {
    this.scroll.handleDisconnect();
  }

  /** Before each render. */
  handleUpdate(): void {
    this.scroll.handleUpdate();
  }

  /** `focusColumn()`: the tab stop of one column. */
  handleFocusColumn(column: string): void {
    // AM and PM come first in some languages.
    const period =
      this.host.columnLabels?.period ?? this.host.text('DayPeriod');
    const columns = [
      ...this.host.renderRoot.querySelectorAll('[role=listbox]'),
    ];
    const isPeriod = (item: Element) =>
      item.getAttribute('aria-label') === period;
    const found =
      column === 'period'
        ? columns.find(isPeriod)
        : columns.filter((item) => !isPeriod(item))[
            ['hours', 'minutes', 'seconds'].indexOf(column)
          ];
    found?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }

  /** Arrows and type-ahead move and choose, as the date and time picker moves. */
  handleColumnKey(event: KeyboardEvent): void {
    if (event.key === 'Enter' && this.host.commitMode === 'confirm') {
      event.preventDefault();
      this.host.time?.draft.handleApply();
      return;
    }
    this.columns.onColumnKey(event);
    if (!event.defaultPrevented) return;
    const active = this.host.shadowRoot?.activeElement as HTMLElement | null;
    if (
      active?.getAttribute('role') === 'option' &&
      active.getAttribute('aria-selected') !== 'true'
    )
      active.click();
  }

  /** After each render: one Tab stop per column, and the focus of a time-only popup. */
  handleRendered(): void {
    const root = this.host.renderRoot;
    const input = root.querySelector<HTMLInputElement>('input');
    if (input && !this.host.editable) input.readOnly = true;
    handleDecorate(this.host);
    const columns = [
      ...root.querySelectorAll<HTMLElement>('[role=listbox].column'),
    ];
    for (const column of columns) {
      const options = [
        ...column.querySelectorAll<HTMLButtonElement>('[role=option]'),
      ];
      const stop =
        options.find((o) => o.getAttribute('aria-selected') === 'true') ??
        options.find((o) => !o.disabled);
      for (const option of options) option.tabIndex = option === stop ? 0 : -1;
    }
    if (
      columns.length &&
      !this.hasColumns &&
      this.host.open &&
      this.host.mode === 'time'
    )
      columns[0]!.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    this.hasColumns = columns.length > 0;
    this.scroll.handleRendered(columns);
  }
}
