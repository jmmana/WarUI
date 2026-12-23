import { TimePanelColumnKeys } from '../date-time-picker/time-panel-column-keys.js';
import { handleDecorate } from './time-aria.js';
import type { WarDatePicker } from './war-date-picker.js';

/** Keyboard of the columns and the focus inside the panel. */
export class TimeInput {
  private readonly columns: TimePanelColumnKeys;
  private hasColumns = false;

  constructor(
    private readonly host: WarDatePicker,
    handleBlocked: () => void,
  ) {
    this.columns = new TimePanelColumnKeys({
      hostElement: host,
      options: () => ({
        wrapNavigation: true,
        pageSize: 5,
        typeaheadTimeout: host.typeAheadTimeout,
      }),
      emit: () => undefined,
      handleBlockedMatch: handleBlocked,
    } as never);
  }

  /** Arrows and type-ahead move and choose, as the date and time picker moves. */
  handleColumnKey(event: KeyboardEvent): void {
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
  }
}
