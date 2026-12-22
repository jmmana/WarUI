/**
 * The month grids of the date and date range pickers, following the WAI-ARIA
 * grid pattern: one day is in the tab order and the arrow keys move it.
 */
import { html, nothing, type TemplateResult } from 'lit';
import { monthGrid } from '@warlockcode/warui-core/datetime/period';
import {
  formatIsoDate,
  isIsoDate,
  parseIsoDate,
  shiftIsoDate,
  toIsoDate,
  todayIso,
  weekdayOfIso,
} from '@warlockcode/warui-core/datetime/plain-date';
import { localeWeekInfo } from '@warlockcode/warui-core/datetime/week-info';
import type { WarDateField } from './date-field.js';

export type DayMark = 'start' | 'end' | 'inside' | undefined;

/** What the grids ask their picker. */
export interface CalendarSource {
  readonly host: WarDateField;
  readonly min: string;
  readonly max: string;
  readonly firstDayOfWeek: number | undefined;
  /** Number of month grids shown side by side. */
  months(): number;
  isDisabled(iso: string): boolean;
  isSelected(iso: string): boolean;
  mark(iso: string): DayMark;
  pick(iso: string): void;
  /** The day under the pointer or the keyboard focus. */
  preview(iso: string): void;
}

const getFirstOfMonth = (iso: string): string => `${iso.slice(0, 8)}01`;

const renderChevron = (path: string): TemplateResult =>
  html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d=${path}></path></svg>`;

export class CalendarView {
  /** The day in the tab order. */
  private focused = '';
  /** First day of the first visible month. */
  private view = '';

  constructor(private readonly source: CalendarSource) {}

  /** Starts on a date, or on today, inside the limits. */
  reset(date: string): void {
    this.focused = this.getClampedDate(isIsoDate(date) ? date : todayIso());
    this.view = getFirstOfMonth(this.focused);
  }

  /** Puts keyboard focus on the day in the tab order. */
  focus(root: ParentNode): void {
    root.querySelector<HTMLElement>(`[data-date="${this.focused}"]`)?.focus();
  }

  private getClampedDate(iso: string): string {
    const { min, max } = this.source;
    if (isIsoDate(min) && iso < min) return min;
    return isIsoDate(max) && iso > max ? max : iso;
  }

  private get host(): WarDateField {
    return this.source.host;
  }

  private get firstDay(): number {
    const own = this.source.firstDayOfWeek;
    if (own !== undefined && Number.isInteger(own) && own >= 0 && own <= 6) return own;
    return localeWeekInfo(this.host.locale)?.firstDay ?? 1;
  }

  /** Makes a day the focused one, turning the page when it is not visible. */
  private setFocusedDate(iso: string): void {
    if (!iso) return;
    this.focused = this.getClampedDate(iso);
    const month = getFirstOfMonth(this.focused);
    const last = shiftIsoDate(this.view, this.source.months() - 1, 'month');
    if (month < this.view) this.view = month;
    else if (month > last)
      this.view = shiftIsoDate(month, 1 - this.source.months(), 'month');
    this.host.requestUpdate();
  }

  private setVisibleMonth(iso: string): void {
    if (!iso) return;
    const { min, max } = this.source;
    const low = isIsoDate(min) ? getFirstOfMonth(min) : iso;
    const high = isIsoDate(max) ? getFirstOfMonth(max) : iso;
    this.view = iso < low ? low : iso > high ? high : iso;
    const day = parseIsoDate(this.focused)!.day;
    this.focused = this.getClampedDate(shiftIsoDate(this.view, day - 1, 'day'));
    if (getFirstOfMonth(this.focused) !== this.view) this.focused = this.getClampedDate(this.view);
    this.host.requestUpdate();
  }

  private getKeyTarget(event: KeyboardEvent): string | undefined {
    const rtl = getComputedStyle(event.currentTarget as Element).direction === 'rtl';
    const step = (days: number): string => shiftIsoDate(this.focused, days, 'day');
    const inWeek = (weekdayOfIso(this.focused) - this.firstDay + 7) % 7;
    const page = (amount: number): string =>
      shiftIsoDate(this.focused, amount, event.shiftKey ? 'year' : 'month');
    const targets: Record<string, () => string> = {
      ArrowLeft: () => step(rtl ? 1 : -1),
      ArrowRight: () => step(rtl ? -1 : 1),
      ArrowUp: () => step(-7),
      ArrowDown: () => step(7),
      Home: () => step(-inWeek),
      End: () => step(6 - inWeek),
      PageUp: () => page(-1),
      PageDown: () => page(1),
    };
    return targets[event.key]?.();
  }

  private readonly handleKeydown = async (event: KeyboardEvent): Promise<void> => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.handleChoice(this.focused);
      return;
    }
    const target = this.getKeyTarget(event);
    if (target === undefined) return;
    event.preventDefault();
    this.setFocusedDate(target);
    this.source.preview(this.focused);
    await this.host.updateComplete;
    this.focus(this.host.renderRoot);
  };

  private handleChoice(iso: string): void {
    if (this.source.isDisabled(iso)) return;
    this.focused = iso;
    this.source.pick(iso);
    this.host.requestUpdate();
  }

  private renderDay(iso: string, today: string): TemplateResult {
    const selected = this.source.isSelected(iso);
    const full = formatIsoDate(iso, this.host.locale, { dateStyle: 'full' });
    return html`<td
      role="gridcell"
      part="day"
      data-date=${iso}
      data-mark=${this.source.mark(iso) ?? nothing}
      tabindex=${iso === this.focused ? '0' : '-1'}
      aria-selected=${selected ? 'true' : 'false'}
      aria-disabled=${this.source.isDisabled(iso) ? 'true' : nothing}
      aria-current=${iso === today ? 'date' : nothing}
      aria-label=${full}
      @click=${() => {
        this.setFocusedDate(iso);
        this.handleChoice(iso);
      }}
      @pointerenter=${() => this.source.preview(iso)}
    >
      ${Number(iso.slice(8))}
    </td>`;
  }

  private renderMonth(first: string): TemplateResult {
    const { year, month } = parseIsoDate(first)!;
    const locale = this.host.locale;
    const today = todayIso();
    const start = this.firstDay;
    const weeks = monthGrid(year, month, { weekStartsOn: start, fixedWeeks: true });
    // 2024-01-07 was a Sunday.
    const weekday = (index: number, style: 'short' | 'long'): string =>
      formatIsoDate(toIsoDate(2024, 1, 7 + ((start + index) % 7)), locale, { weekday: style });
    return html`<table
      part="grid"
      role="grid"
      aria-label=${formatIsoDate(first, locale, { month: 'long', year: 'numeric' })}
      @keydown=${this.handleKeydown}
    >
      <caption class=${this.source.months() === 1 ? 'sr' : ''} aria-live="polite">
        ${formatIsoDate(first, locale, { month: 'long', year: 'numeric' })}
      </caption>
      <thead>
        <tr>
          ${Array.from({ length: 7 }, (_, index) =>
            html`<th scope="col" abbr=${weekday(index, 'long')}>${weekday(index, 'short').slice(0, 3)}</th>`,
          )}
        </tr>
      </thead>
      <tbody>
        ${weeks.map(
          (week) =>
            html`<tr>
              ${week.map((cell) => {
                const iso = toIsoDate(cell.year, cell.month, cell.day);
                return cell.outside || !iso
                  ? html`<td></td>`
                  : this.renderDay(iso, today);
              })}
            </tr>`,
        )}
      </tbody>
    </table>`;
  }

  private renderJump(): TemplateResult {
    const locale = this.host.locale;
    const { year, month } = parseIsoDate(this.view)!;
    const { min, max } = this.source;
    const from = isIsoDate(min) ? Number(min.slice(0, 4)) : year - 100;
    const to = isIsoDate(max) ? Number(max.slice(0, 4)) : year + 20;
    const change = (nextYear: number, nextMonth: number): void =>
      this.setVisibleMonth(toIsoDate(nextYear, nextMonth, 1));
    return html`<div>
      <select
        part="month"
        aria-label=${this.host.text('Month')}
        @change=${(event: Event) => change(year, Number((event.target as HTMLSelectElement).value))}
      >
        ${Array.from({ length: 12 }, (_, index) =>
          html`<option value=${index + 1} .selected=${index + 1 === month}>
            ${formatIsoDate(toIsoDate(2024, index + 1, 1), locale, { month: 'long' })}
          </option>`,
        )}
      </select>
      <select
        part="year"
        aria-label=${this.host.text('Year')}
        @change=${(event: Event) => change(Number((event.target as HTMLSelectElement).value), month)}
      >
        ${Array.from({ length: Math.max(1, to - from + 1) }, (_, index) =>
          html`<option value=${from + index} .selected=${from + index === year}>${from + index}</option>`,
        )}
      </select>
    </div>`;
  }

  private renderArrow(amount: -1 | 1): TemplateResult {
    const { min, max } = this.source;
    const last = shiftIsoDate(this.view, this.source.months() - 1, 'month');
    const blocked =
      amount < 0
        ? isIsoDate(min) && this.view <= getFirstOfMonth(min)
        : isIsoDate(max) && last >= getFirstOfMonth(max);
    return html`<button
      part=${amount < 0 ? 'previous' : 'next'}
      type="button"
      aria-label=${this.host.text(amount < 0 ? 'PreviousMonth' : 'NextMonth')}
      ?disabled=${blocked}
      @click=${() => this.setVisibleMonth(shiftIsoDate(this.view, amount, 'month'))}
    >
      ${renderChevron(amount < 0 ? 'm15 5-7 7 7 7' : 'm9 5 7 7-7 7')}
    </button>`;
  }

  render(): TemplateResult {
    if (!this.view) this.reset('');
    return html`<div part="header">
        ${this.renderArrow(-1)}${this.renderJump()}${this.renderArrow(1)}
      </div>
      <div class="months">
        ${Array.from({ length: this.source.months() }, (_, index) =>
          this.renderMonth(shiftIsoDate(this.view, index, 'month')),
        )}
      </div>`;
  }
}
