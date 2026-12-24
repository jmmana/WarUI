import { css } from 'lit';
import { TimeWheelPointer } from './time-wheel-pointer.js';
import type { WarDatePicker } from './war-date-picker.js';

const wheelStyles = css`
  [part='time'] .column[data-wheel] {
    block-size: calc(
      var(--war-time-wheel-item, 2.5rem) * var(--war-time-wheel-items, 5)
    );
    max-block-size: none;
    padding-block: calc(
      var(--war-time-wheel-item, 2.5rem) *
        (var(--war-time-wheel-items, 5) - 1) / 2
    );
    box-sizing: border-box;
    scroll-snap-type: y mandatory;
    scroll-padding-block: calc(
      var(--war-time-wheel-item, 2.5rem) *
        (var(--war-time-wheel-items, 5) - 1) / 2
    );
    scrollbar-width: none;
    overscroll-behavior: contain;
    cursor: grab;
    /* A drag that selects text would scroll the column the other way. */
    user-select: none;
    /* The band in the middle, where the chosen entry rests. */
    background: linear-gradient(
        var(--war-color-border),
        var(--war-color-border)
      )
      center / 100% var(--war-time-wheel-item, 2.5rem) no-repeat;
  }
  [part='time'] .column[data-wheel][data-dragged] {
    scroll-snap-type: none;
    scroll-behavior: auto;
    cursor: grabbing;
  }
  [part='time'] .column[data-wheel] button {
    block-size: var(--war-time-wheel-item, 2.5rem);
    min-block-size: var(--war-time-wheel-item, 2.5rem);
    scroll-snap-align: center;
  }
  @media (prefers-reduced-motion: reduce) {
    /* A flick stops at the next entry: no momentum. */
    [part='time'] .column[data-wheel] button {
      scroll-snap-stop: always;
    }
  }
`;

/** How long without a scroll counts as at rest, where `scrollend` is missing. */
const REST_MS = 150;

/** The columns as wheels: the entry in the middle is the chosen one. */
export class TimeWheel {
  /** What stops listening to a column. */
  private readonly heard = new WeakMap<HTMLElement, AbortController>();
  private readonly timers = new WeakMap<HTMLElement, number>();
  private readonly pointer = new TimeWheelPointer({
    step: (column, by) => this.handleStep(column, by),
    release: (column) => {
      if (this.host.wheelCommit === 'release') this.handleSettle(column);
    },
    isReleaseCommit: () => this.host.wheelCommit === 'release',
  });

  constructor(private readonly host: WarDatePicker) {
    const root = host.renderRoot as ShadowRoot;
    root.adoptedStyleSheets = [
      ...root.adoptedStyleSheets,
      wheelStyles.styleSheet!,
    ];
  }

  handleSize(column: HTMLElement): void {
    const asked = this.host.wheelVisibleItems;
    const items = asked === 3 || asked === 7 ? asked : 5;
    column.style.setProperty('--war-time-wheel-items', String(items));
    column.toggleAttribute('data-wheel', true);
    if (this.heard.has(column)) return;
    const stop = new AbortController();
    const { signal } = stop;
    this.heard.set(column, stop);
    column.addEventListener('scroll', () => this.handleScrolled(column), {
      signal,
    });
    column.addEventListener('scrollend', () => this.handleRest(column), {
      signal,
    });
    this.pointer.handleAdd(column, signal);
  }

  /** Makes a wheel a list again. */
  handleRemove(column: HTMLElement): void {
    const stop = this.heard.get(column);
    if (!stop) return;
    stop.abort();
    this.heard.delete(column);
    clearTimeout(this.timers.get(column));
    this.pointer.handleAbort();
    this.pointer.handleSettled(column);
    column.removeAttribute('data-wheel');
    column.style.removeProperty('--war-time-wheel-items');
  }

  /** Ends a drag or a flick that is going on. */
  handleAbort(): void {
    this.pointer.handleAbort();
  }

  /** Puts the chosen entry, or else `fallback`, in the middle. */
  handleAlign(column: HTMLElement, fallback: HTMLElement | undefined): void {
    const chosen = column.querySelector<HTMLElement>(
      '[role=option][aria-selected=true]',
    );
    const target = chosen ?? fallback;
    // A wheel on the move is left alone.
    if (target && !this.pointer.isMoving(column))
      this.handleCenter(column, target, 'instant');
  }

  private handleCenter(
    column: HTMLElement,
    entry: HTMLElement,
    behavior: ScrollBehavior,
  ): void {
    const top =
      entry.offsetTop -
      column.offsetTop -
      (column.clientHeight - entry.offsetHeight) / 2;
    // Already there: a scroll would only start the rest timer again.
    if (Math.abs(column.scrollTop - top) < 1) return;
    column.scrollTo({ top, behavior });
  }

  private handleScrolled(column: HTMLElement): void {
    clearTimeout(this.timers.get(column));
    this.timers.set(
      column,
      window.setTimeout(() => this.handleRest(column), REST_MS),
    );
  }

  private handleRest(column: HTMLElement): void {
    clearTimeout(this.timers.get(column));
    // Only what the user moved chooses: placing a wheel does not.
    if (
      !column.isConnected ||
      !this.pointer.isMoving(column) ||
      this.pointer.isHeld(column)
    )
      return;
    this.handleSettle(column);
  }

  /** The entries with their place; copies of a looping wheel stand for the real one. */
  private getEntries(column: HTMLElement) {
    return [...column.querySelectorAll<HTMLButtonElement>('button')].map(
      (button) => ({
        button,
        middle:
          button.offsetTop -
          column.offsetTop +
          button.offsetHeight / 2 -
          column.scrollTop,
      }),
    );
  }

  /** Chooses the allowed entry nearest the middle, once, and rests on it. */
  handleSettle(column: HTMLElement): void {
    const middle = column.clientHeight / 2;
    const [nearest] = this.getEntries(column)
      .filter((entry) => !entry.button.disabled)
      .sort(
        (a, b) => Math.abs(a.middle - middle) - Math.abs(b.middle - middle),
      );
    this.pointer.handleSettled(column);
    if (!nearest) return;
    this.handleCenter(column, nearest.button, 'smooth');
    // A click on a copy reaches the real entry.
    const real = nearest.button.hasAttribute('data-copy')
      ? this.getReal(column, nearest.button)
      : nearest.button;
    if (real && real.getAttribute('aria-selected') !== 'true') real.click();
  }

  private getReal(
    column: HTMLElement,
    copy: HTMLElement,
  ): HTMLButtonElement | undefined {
    return [
      ...column.querySelectorAll<HTMLButtonElement>('[role=option]'),
    ].find((option) => option.textContent === copy.textContent);
  }

  /** One notch of a mouse wheel: the next allowed entry, going round with `wheelLoop`. */
  private handleStep(column: HTMLElement, by: 1 | -1): void {
    const options = [
      ...column.querySelectorAll<HTMLButtonElement>('[role=option]'),
    ].filter(
      (option) =>
        !option.disabled || option.getAttribute('aria-selected') === 'true',
    );
    if (!options.length) return;
    const at = options.findIndex(
      (option) => option.getAttribute('aria-selected') === 'true',
    );
    const asked = at < 0 ? 0 : at + by;
    const index = this.host.wheelLoop
      ? (asked + options.length) % options.length
      : Math.max(0, Math.min(asked, options.length - 1));
    const next = options[index]!;
    if (next.disabled || next.getAttribute('aria-selected') === 'true') return;
    this.handleCenter(column, next, 'instant');
    next.click();
  }
}
