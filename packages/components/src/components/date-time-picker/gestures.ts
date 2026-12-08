/** Horizontal swipes page the calendar; a downward swipe dismisses a sheet. */
export function swipeDirection(
  dx: number,
  dy: number,
  threshold = 50,
): 'left' | 'right' | 'down' | undefined {
  if (Math.abs(dx) >= threshold && Math.abs(dx) > Math.abs(dy))
    return dx < 0 ? 'left' : 'right';
  return dy >= threshold && dy > Math.abs(dx) ? 'down' : undefined;
}

/** Order of the wheel columns as the locale writes a date. */
export function wheelOrder(locale: string): ('year' | 'month' | 'day')[] {
  return new Intl.DateTimeFormat(locale, { timeZone: 'UTC' })
    .formatToParts(0)
    .map((p) => p.type)
    .filter((t) => t === 'year' || t === 'month' || t === 'day');
}

/** Lets the back button close an open overlay instead of leaving the page. */
export class BackButton {
  private active = false;

  constructor(private readonly close: () => void) {}

  private readonly onPop = (): void => {
    this.active = false;
    removeEventListener('popstate', this.onPop);
    this.close();
  };

  sync(open: boolean): void {
    if (open === this.active) return;
    this.active = open;
    if (open) {
      history.pushState({ warDatePicker: true }, '');
      addEventListener('popstate', this.onPop);
    } else {
      removeEventListener('popstate', this.onPop);
      history.back();
    }
  }
}
