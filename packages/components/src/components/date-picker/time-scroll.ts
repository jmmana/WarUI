import { devWarn } from '../../base/dev-warn.js';
import { getShownHour } from './time-clock.js';
import { getHourCycle } from './time-text.js';
import { parseDigits } from './time-digits.js';
import { TimeLoop } from './time-loop.js';
import { getClock } from './time-zone.js';
import type { WarDatePicker } from './war-date-picker.js';

/** Keeps the chosen entry of each column at the top of its list. */
export class TimeScroll {
  private shown = new WeakMap<Element, Element>();

  private readonly loop = new TimeLoop();

  private wheel: import('./time-wheel.js').TimeWheel | undefined;
  /** The one load of the wheel code, and whether it failed. */
  private loading: Promise<void> | undefined;
  private hasFailed = false;

  constructor(private readonly host: WarDatePicker) {}

  handleUpdate(): void {
    if (this.host.renderRoot) this.loop.handleRemove(this.host.renderRoot);
  }

  /** `columnHeight` and `scrollBehavior`, as the custom properties of the styles. */
  private handleSize(column: HTMLElement): void {
    const { columnHeight, scrollBehavior } = this.host;
    if (columnHeight)
      column.style.setProperty('--war-time-column-height', `${columnHeight}px`);
    if (scrollBehavior)
      column.style.setProperty(
        '--war-time-column-scroll',
        scrollBehavior === 'instant' ? 'auto' : 'smooth',
      );
  }

  /** With no value the lists stand at the current time, which stays unchosen. */
  private getNowEntry(options: HTMLElement[], index: number): HTMLElement {
    const now = getClock(this.host);
    const hour = getShownHour(now.getHours(), getHourCycle(this.host));
    const wanted = [hour, now.getMinutes(), now.getSeconds()][index] ?? 0;
    const found = [...options]
      .reverse()
      .find((o) => Number.parseInt(parseDigits(o.textContent), 10) <= wanted);
    return found ?? options[0]!;
  }

  handleDisconnect(): void {
    this.wheel?.handleAbort();
  }

  /** Loads the wheel once; if that fails the columns stay lists. */
  private handleLoad(): void {
    this.loading ??= import('./time-wheel.js')
      .then(({ TimeWheel }) => {
        this.wheel = new TimeWheel(this.host);
      })
      .catch((error: unknown) => {
        this.hasFailed = true;
        devWarn('war-date-picker', `the wheel did not load: ${String(error)}`);
      })
      .then(() => this.host.requestUpdate());
  }

  handleRendered(columns: readonly HTMLElement[]): void {
    if (!this.host.open) {
      // The next opening may try again.
      if (this.hasFailed) this.loading = undefined;
      this.hasFailed = false;
      this.shown = new WeakMap();
      return;
    }
    // The dialog is shown after this render; only then do the lists have a height.
    requestAnimationFrame(() => this.handleScroll(columns));
  }

  private handleScroll(columns: readonly HTMLElement[]): void {
    const isWheel = this.host.timePresentation === 'wheel';
    if (isWheel && !this.wheel && !this.hasFailed) return this.handleLoad();
    columns.forEach((column, index) => {
      this.handleSize(column);
      const wheel = isWheel ? this.wheel : undefined;
      if (wheel) wheel.handleSize(column);
      else this.wheel?.handleRemove(column);
      if (this.host.wheelLoop) this.loop.handleAdd(column);
      if (wheel) wheel.handleAlign(column, this.getNowTarget(column, index));
      else this.handleAlign(column, index);
    });
  }

  /** The entry of the current time, for a wheel with no value. */
  private getNowTarget(
    column: HTMLElement,
    index: number,
  ): HTMLElement | undefined {
    const options = [...column.querySelectorAll<HTMLElement>('[role=option]')];
    return options.length ? this.getNowEntry(options, index) : undefined;
  }

  /** The chosen entry, or at first the current time, goes to the top. */
  private handleAlign(column: HTMLElement, index: number): void {
    const options = [...column.querySelectorAll<HTMLElement>('[role=option]')];
    const selected = options.find(
      (o) => o.getAttribute('aria-selected') === 'true',
    );
    const target =
      selected ??
      (this.shown.has(column) || !options.length
        ? undefined
        : this.getNowEntry(options, index));
    const moved = target && this.shown.get(column) !== target;
    // With a loop the copies push the list down, so the place is set each time.
    if (!target || (!moved && !this.host.wheelLoop)) return;
    this.shown.set(column, target);
    const top =
      target.offsetTop - (column.firstElementChild as HTMLElement).offsetTop;
    // The copies were just put back: move at once, so that no jump is seen.
    if (this.host.wheelLoop) column.scrollTo({ top, behavior: 'instant' });
    else column.scrollTop = top;
  }
}
