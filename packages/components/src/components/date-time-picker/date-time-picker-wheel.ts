import { monthNames } from '@warlockcode/warui-core/datetime/format';
import { partsToWall, wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { dayProblem } from './day-rules.js';
import { wheelOrder } from './gestures.js';
import { html } from 'lit';
import { getFormatLocale } from './date-time-picker-locale.js';
import { handleClampWall } from './date-time-picker-time-limits.js';
import { handleRules } from './date-time-picker-constraints.js';
import { handleApi } from './date-time-picker-api-events.js';
import { syncRefresh } from './date-time-picker-form-state.js';

/** Executes renderWheel for WarDateTimePicker. */
export function renderWheel(host: DateTimePickerHost) {
  const p = wallParts(host.cursor);
  const locale = getFormatLocale(host) ?? 'en';
  const days = new Date(Date.UTC(p.year, p.month, 0)).getUTCDate();
  const names = monthNames(getFormatLocale(host), 'short');
  const columns = {
    year: Array.from({ length: 21 }, (_, i) => p.year - 10 + i),
    month: Array.from({ length: 12 }, (_, i) => i + 1),
    day: Array.from({ length: days }, (_, i) => i + 1),
  };
  const choose = (unit: 'year' | 'month' | 'day', value: number) => {
    const next = { year: p.year, month: p.month, day: p.day, [unit]: value };
    const last = new Date(Date.UTC(next.year, next.month, 0)).getUTCDate();
    next.day = Math.min(next.day, last);
    const wall = partsToWall(next);
    if (wall === undefined) return;
    host.cursor = handleClampWall(host, wall);
    if (!host.locked && !dayProblem(wall, handleRules(host))) {
      handleApi(host, 'wheel').selectDate(next, 'selection');
      host.editing = undefined;
      syncRefresh(host);
    }
  };
  return html`<div part="wheel">
    ${wheelOrder(locale).map((unit) => {
      const items = columns[unit];
      const loops = host.wheelLoop && unit !== 'year' ? 3 : 1;
      return html`<div role="listbox" aria-label=${unit} data-unit=${unit}>
        ${Array.from({ length: loops }, (_, loop) =>
          items.map(
            (value) =>
              html`<button
                type="button"
                role="option"
                data-value=${value}
                data-loop=${loop}
                aria-selected=${value === p[unit] ? 'true' : 'false'}
                @click=${() => {
                  choose(unit, value);
                }}
              >
                ${unit === 'month' ? names[value - 1] : host.getDigits(String(value))}
              </button>`,
          ),
        )}
      </div>`;
    })}
  </div>`;
}

/** Executes centerWheel for WarDateTimePicker. */
export function handleCenterWheel(host: DateTimePickerHost): void {
  for (const column of host.renderRoot.querySelectorAll<HTMLElement>(
    '[part=wheel] [role=listbox]',
  )) {
    const rows = column.querySelectorAll<HTMLElement>('[aria-selected=true]');
    const row = rows[Math.floor(rows.length / 2)];
    if (row)
      column.scrollTop =
        row.offsetTop -
        column.offsetTop -
        (column.clientHeight - row.offsetHeight) / 2;
  }
}
