import { TimePanelColumnKeys } from '../date-time-picker/time-panel-column-keys.js';
import {
  formatJoinedValue,
  getValueDay,
  getValueSeconds,
} from './time-clock.js';
import type { WarDatePicker } from './war-date-picker.js';

/** Keyboard of the columns and of the input, and the focus inside the panel. */
export class TimeInput {
  private readonly columns: TimePanelColumnKeys;
  private hasColumns = false;
  private isListening = false;

  constructor(private readonly host: WarDatePicker) {
    this.columns = new TimePanelColumnKeys({
      hostElement: host,
      options: () => ({
        wrapNavigation: true,
        pageSize: 5,
        typeaheadTimeout: host.typeAheadTimeout,
      }),
      emit: () => undefined,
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
    if (!this.isListening) {
      this.isListening = true;
      root.addEventListener('keydown', (event) =>
        this.handleSegmentKey(event as KeyboardEvent),
      );
    }
    const input = root.querySelector<HTMLInputElement>('input');
    if (input && !this.host.editable) input.readOnly = true;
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

  /** ArrowUp and ArrowDown in the input step the hour, minute or second under the caret. */
  private handleSegmentKey(event: KeyboardEvent): void {
    const { host } = this;
    const input = event.composedPath()[0];
    const by = event.key === 'ArrowUp' ? 1 : event.key === 'ArrowDown' ? -1 : 0;
    if (!(input instanceof HTMLInputElement) || !by || event.altKey) return;
    if (!host.segmentEditing || !host.isEditable || host.mode === 'date')
      return;
    const seconds = getValueSeconds(host.value);
    if (seconds === undefined) return;
    event.preventDefault();
    const at = input.selectionStart ?? input.value.length;
    const colon = input.value.indexOf(':');
    const segment =
      at <= colon ? 0 : input.value.slice(colon + 1, at).includes(':') ? 2 : 1;
    const step = [host.hourStep * 3600, host.minuteStep * 60, host.secondStep][
      segment
    ]!;
    const size = [86_400, 3600, 60][segment]!;
    const rest = seconds % size;
    const next = seconds - rest + ((rest + by * step + size) % size);
    host.commit(
      formatJoinedValue(getValueDay(host.value), next, host.showSeconds),
    );
    void host.updateComplete.then(() => input.setSelectionRange(at, at));
  }
}
