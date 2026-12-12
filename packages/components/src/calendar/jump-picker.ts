/** Jump-to-date popover opened from the toolbar title (CALE-A08-F10..F12). */

export type CalendarPickerGranularity = 'day' | 'month' | 'year';

export interface CalendarJumpPickerContext {
  /** The date the calendar is anchored on. */
  date: Date;
  granularity: CalendarPickerGranularity;
  /** Inclusive year bounds offered by the month and year pages. */
  yearRange: { min: number; max: number };
  firstDay: number;
  label: string;
  /** Called with the picked date; the page decides what to do. */
  onPick: (date: Date) => void;
  onEscape: () => void;
  monthNames: readonly string[];
  weekdayNames: readonly string[];
}

const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));

function btn(doc: Document, text: string, cls: string, run: () => void): HTMLButtonElement {
  const b = doc.createElement('button');
  b.type = 'button';
  b.className = `war-calendar__jump-btn ${cls}`;
  b.textContent = text;
  b.addEventListener('click', run);
  return b;
}

/** Days of the month page in week rows, `null` for padding cells. */
export function calendarJumpDays(year: number, month: number, firstDay: number): (Date | null)[] {
  const lead = (new Date(year, month, 1).getDay() - firstDay + 7) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= count; d += 1) cells.push(new Date(year, month, d));
  return cells;
}

/** Builds the popover; the caller appends it and handles focus. */
export function buildCalendarJumpPicker(doc: Document, ctx: CalendarJumpPickerContext): HTMLElement {
  const root = doc.createElement('div');
  root.className = 'war-calendar__jump';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'false');
  root.setAttribute('aria-label', ctx.label);
  let year = clamp(ctx.date.getFullYear(), ctx.yearRange.min, ctx.yearRange.max);
  let month = ctx.date.getMonth();
  const draw = (): void => {
    root.replaceChildren();
    const head = doc.createElement('div');
    head.className = 'war-calendar__jump-head';
    const step = ctx.granularity === 'day' ? 'month' : 'year';
    const move = (n: number): void => {
      if (step === 'month') {
        const d = new Date(year, month + n, 1);
        year = d.getFullYear();
        month = d.getMonth();
      } else year += n;
      year = clamp(year, ctx.yearRange.min, ctx.yearRange.max);
      draw();
    };
    const prev = btn(doc, '‹', 'war-calendar__jump-prev', () => move(-1));
    prev.setAttribute('aria-label', `Previous ${step}`);
    const next = btn(doc, '›', 'war-calendar__jump-next', () => move(1));
    next.setAttribute('aria-label', `Next ${step}`);
    const caption = doc.createElement('span');
    caption.className = 'war-calendar__jump-caption';
    caption.setAttribute('aria-live', 'polite');
    caption.textContent = ctx.granularity === 'day' ? `${ctx.monthNames[month]} ${year}` : String(year);
    head.append(prev, caption, next);
    root.append(head);
    const grid = doc.createElement('div');
    grid.className = 'war-calendar__jump-grid';
    grid.dataset.granularity = ctx.granularity;
    if (ctx.granularity === 'day') {
      for (let i = 0; i < 7; i += 1) {
        const w = doc.createElement('span');
        w.className = 'war-calendar__jump-weekday';
        w.textContent = ctx.weekdayNames[(i + ctx.firstDay) % 7] ?? '';
        grid.append(w);
      }
      for (const cell of calendarJumpDays(year, month, ctx.firstDay)) {
        if (!cell) {
          grid.append(doc.createElement('span'));
          continue;
        }
        const b = btn(doc, String(cell.getDate()), 'war-calendar__jump-day', () => ctx.onPick(cell));
        if (cell.toDateString() === ctx.date.toDateString()) b.setAttribute('aria-current', 'date');
        grid.append(b);
      }
    } else if (ctx.granularity === 'month') {
      ctx.monthNames.forEach((name, i) => {
        const b = btn(doc, name, 'war-calendar__jump-month', () => ctx.onPick(new Date(year, i, 1)));
        if (year === ctx.date.getFullYear() && i === ctx.date.getMonth()) b.setAttribute('aria-current', 'date');
        grid.append(b);
      });
    } else {
      const from = clamp(year - 5, ctx.yearRange.min, Math.max(ctx.yearRange.min, ctx.yearRange.max - 11));
      for (let y = from; y < from + 12 && y <= ctx.yearRange.max; y += 1) {
        const b = btn(doc, String(y), 'war-calendar__jump-year', () => ctx.onPick(new Date(y, ctx.date.getMonth(), 1)));
        if (y === ctx.date.getFullYear()) b.setAttribute('aria-current', 'date');
        grid.append(b);
      }
    }
    root.append(grid);
  };
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      ctx.onEscape();
    }
  });
  draw();
  return root;
}
