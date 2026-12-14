import { dateFromIso } from './selection.js';

/** ARIA semantics for the month and time-grid cells (CALE-A17-F01, F02). */

export function dateLabel(iso: string, locale: string | undefined): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(dateFromIso(iso));
}

/** Gives the month table grid semantics and every day cell a descriptive name. */
export function annotateGrid(root: HTMLElement, locale: string | undefined): void {
  const table = root.querySelector<HTMLElement>('table.war-calendar__grid');
  if (table) {
    table.setAttribute('role', 'grid');
    table.querySelectorAll('tr').forEach((row) => row.setAttribute('role', 'row'));
    table.querySelectorAll('th').forEach((th) => th.setAttribute('role', 'columnheader'));
    table.querySelectorAll<HTMLElement>('td.war-calendar__day[data-date]').forEach((td) => {
      td.setAttribute('role', 'gridcell');
      const iso = td.dataset.date as string;
      const count = Number(td.querySelector<HTMLElement>('.war-calendar__events')?.dataset.count ?? 0);
      const parts = [dateLabel(iso, locale)];
      if (count > 0) parts.push(`${count} ${count === 1 ? 'event' : 'events'}`);
      if (td.getAttribute('aria-current') === 'date') parts.push('today');
      if (td.dataset.disabled !== undefined) parts.push('unavailable');
      td.setAttribute('aria-label', parts.join(', '));
      // State hooks for styling (CALE-A19-F12).
      const weekday = dateFromIso(iso).getDay();
      td.toggleAttribute('data-today', td.getAttribute('aria-current') === 'date');
      td.toggleAttribute('data-weekend', weekday === 0 || weekday === 6);
      td.toggleAttribute('data-outside', td.classList.contains('war-calendar__day--outside'));
      td.toggleAttribute('data-has-events', count > 0);
    });
  }
  root.querySelectorAll<HTMLElement>('.war-calendar__slot[data-date]').forEach((slot) => {
    const parts = [`${dateLabel(slot.dataset.date as string, locale)}, ${slot.dataset.time ?? ''}`];
    if (slot.dataset.nonbusiness !== undefined) parts.push('outside business hours');
    slot.setAttribute('aria-label', parts.join(', '));
  });
}
