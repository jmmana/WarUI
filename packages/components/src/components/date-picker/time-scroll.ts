import { getShownHour } from './time-clock.js';
import { getHourCycle } from './time-text.js';
import type { WarDatePicker } from './war-date-picker.js';

/** Keeps the chosen entry of each column at the top of its list. */
export class TimeScroll {
  private shown = new WeakMap<Element, Element>();

  constructor(private readonly host: WarDatePicker) {}

  /** With no value the lists stand at the current time, which stays unchosen. */
  private getNowEntry(options: HTMLElement[], index: number): HTMLElement {
    const now = this.host.getNow?.() ?? new Date();
    const hour = getShownHour(now.getHours(), getHourCycle(this.host));
    const wanted = [hour, now.getMinutes(), now.getSeconds()][index] ?? 0;
    const found = [...options]
      .reverse()
      .find((o) => Number.parseInt(o.textContent, 10) <= wanted);
    return found ?? options[0]!;
  }

  handleRendered(columns: readonly HTMLElement[]): void {
    if (!this.host.open) {
      this.shown = new WeakMap();
      return;
    }
    // The dialog is shown after this render; only then do the lists have a height.
    requestAnimationFrame(() => this.handleScroll(columns));
  }

  private handleScroll(columns: readonly HTMLElement[]): void {
    columns.forEach((column, index) => {
      const options = [
        ...column.querySelectorAll<HTMLElement>('[role=option]'),
      ];
      const selected = options.find(
        (o) => o.getAttribute('aria-selected') === 'true',
      );
      const target =
        selected ??
        (this.shown.has(column) || !options.length
          ? undefined
          : this.getNowEntry(options, index));
      if (!target || this.shown.get(column) === target) return;
      this.shown.set(column, target);
      column.scrollTop = target.offsetTop - options[0]!.offsetTop;
    });
  }
}
