import type { DateTimePickerHost } from './date-time-picker-host.js';
import { pickerParts } from './plugins.js';
import { getShownHourCycle } from './date-time-picker-time-entry.js';
import { html, nothing } from 'lit';
import { renderTimeColumn } from '../../date-fields/time-column.js';
import type { WarDateTimePickerTimeUnit } from './constraints.js';
import type { WarDateTimePickerTimeView } from './time-panel.js';
import {
  handleBlockedReason,
  handleTimeBlocked,
} from './date-time-picker-time-limits.js';
import { getFormatLocale } from './date-time-picker-locale.js';
import { renderTimeView } from './date-time-picker-time-slots.js';
import { handleEffectiveTimeViews } from './date-time-picker-time-panel.js';

/** Executes columnText for WarDateTimePicker. */
export function handleColumnText(
  host: DateTimePickerHost,
  unit: 'hour' | 'minute',
  value: number,
  fallback: string,
): string {
  const h12 = getShownHourCycle(host) === 'h12' && unit === 'hour';
  const at =
    unit === 'hour'
      ? Date.UTC(1970, 0, 1, h12 && value === 12 ? 0 : value)
      : Date.UTC(1970, 0, 1, 0, value);
  return (
    host.formatter?.(new Date(at), {
      locale: getFormatLocale(host),
      format: host.effectiveFormat,
      target: 'column',
      defaultFormat: () => fallback,
    }) ?? fallback
  );
}

/** Executes renderTime for WarDateTimePicker. */
export function renderTime(host: DateTimePickerHost) {
  const views = handleEffectiveTimeViews(host);
  const shown =
    views.length > 0 && !views.includes(host.timeView)
      ? (views[0] as WarDateTimePickerTimeView)
      : host.timeView;
  const toggle =
    views.length > 1 && host.showViewToggle
      ? html`<div
          class="view-toggle"
          part="view-toggle"
          role="group"
          aria-label=${host.getUi('timeView', 'Time view')}
        >
          ${views.map(
            (v) =>
              html`<button
                type="button"
                part="view-button"
                data-view=${v}
                aria-pressed=${v === shown ? 'true' : 'false'}
                @click=${() => {
                  host.setTimeView(v);
                }}
              >
                ${v}
              </button>`,
          )}
        </div>`
      : nothing;
  return html`${toggle}${renderTimeView(host, shown)}`;
}

/** The template content and longer name of one column cell, when the page gives them. */
function getCellExtras(
  host: DateTimePickerHost,
  unit: WarDateTimePickerTimeUnit | undefined,
  item: { label: string; value: number; selected: boolean },
): { content?: unknown; name?: string } {
  if (!host.timeCellTemplate && !host.getOptionDescription) return {};
  const description = host.getOptionDescription?.({ value: item.label });
  const focused = host.shadowRoot?.activeElement?.getAttribute('data-value') === `${unit}:${item.value}`;
  const content = host.timeCellTemplate?.({
    value: item.value,
    unit: unit ?? 'period',
    selected: item.selected,
    disabled: host.locked || handleTimeBlocked(host, unit, item.value),
    focused,
  });
  return {
    ...(content === undefined ? {} : { content }),
    ...(description ? { name: `${item.label}, ${description}` } : {}),
  };
}

/** Executes column for WarDateTimePicker. */
export function handleColumn(
  host: DateTimePickerHost,
  label: string,
  items: { label: string; value: number; selected: boolean }[],
  pick: (value: number) => void,
  unit?: WarDateTimePickerTimeUnit,
) {
  const mode = host.disabledOptionMode ?? 'disable';
  const blocked = (value: number): boolean =>
    host.locked || handleTimeBlocked(host, unit, value);
  const shown =
    mode === 'hide'
      ? items.filter((item) => !handleTimeBlocked(host, unit, item.value))
      : items;
  if (mode === 'hide' && shown.length === 0)
    return html`<div
      role="listbox"
      class="column"
      aria-label=${label}
      data-empty
    >
      <span part="empty" role="status"
        >${host.emptyListMessage ?? host.getUi('noOptions', 'No times available')}</span
      >
    </div>`;
  return renderTimeColumn(
    label,
    shown.map((item) => ({
      label: item.label,
      ...getCellExtras(host, unit, item),
      selected: item.selected,
      disabled: blocked(item.value),
      reason:
        mode === 'disable-with-reason' &&
        handleTimeBlocked(host, unit, item.value)
          ? html` <small part="option-reason"
              >${handleBlockedReason(host, unit, item.value)}</small
            >`
          : nothing,
      pick: () => {
        pick(item.value);
      },
    })),
    !!pickerParts.timePanel,
  );
}
