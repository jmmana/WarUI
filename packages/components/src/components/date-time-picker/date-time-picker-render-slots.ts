import { parseText } from './date-time-picker-text-parsing.js';
import { renderShortcutHelp } from './date-time-picker-shortcut-help.js';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { DAY_MS, dayProblem } from './day-rules.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { WarDateTimePickerSlotContext } from './time-panel.js';
import { durationLabel, minutesOf, timeSlots } from './time-view.js';
import { handlePickSlot, handleSlotBlocked, isCurrentSlot } from './date-time-picker-time-slots.js';
import { handleActiveSlot } from './date-time-picker-time-panel.js';
import { getFormatLocale } from './date-time-picker-locale.js';
import { getMultiple } from './date-time-picker-multi-select.js';
import { formatDay, formatTodayWall } from './date-time-picker-formatting.js';
import { handleChooseNow, handleNowTarget, handleRemoveChip } from './date-time-picker-chips.js';
import { handleChooseToday } from './date-time-picker-month-navigation.js';
import { handleRules } from './date-time-picker-constraints.js';
import { handleClearFromPanel } from './date-time-picker-range-values.js';

/** Builds the render context of one time slot. */
function createSlotContext(
  host: DateTimePickerHost,
  slot: ReturnType<typeof timeSlots>[number],
  t: ReturnType<typeof wallParts> | undefined,
): WarDateTimePickerSlotContext {
  const pad = (n: number): string => String(n).padStart(2, '0');
  const text = `${pad(slot.hour)}:${pad(slot.minute)}`;
  const selected = host.timeMultiple
    ? !!host.timeSelections?.includes(text)
    : t?.hour === slot.hour && t.minute === slot.minute;
  const disabled =
    host.locked || handleSlotBlocked(host, slot.hour, slot.minute);
  const context: WarDateTimePickerSlotContext = {
    time: text,
    hour: slot.hour,
    minute: slot.minute,
    selected,
    disabled,
    active: handleActiveSlot(host) === text,
    meta: host.slotMeta?.[text],
    value: text,
    focused: handleActiveSlot(host) === text,
  };
  return context;
}

/** Renders one time slot option with its duration hint. */
function renderSlotButton(
  host: DateTimePickerHost,
  slot: ReturnType<typeof timeSlots>[number],
  t: ReturnType<typeof wallParts> | undefined,
  from: number | undefined,
  marked: number | undefined,
) {
  const context = createSlotContext(host, slot, t);
  const text = context.time;
  const selected = context.selected;
  const disabled = context.disabled;
  const custom = (host.slotTemplate ?? host.renderSlot)?.(context) ?? undefined;
  const description = host.getOptionDescription?.({ value: text });
  return html`<button
    type="button"
    role="option"
    data-slot=${text}
    data-range=${ifDefined(host.slotRange?.(text))}
    ?data-current=${!!host.showCurrentTimeMarker && isCurrentSlot(host, text)}
    class=${host.slotClassName?.(context) ?? ''}
    aria-label=${ifDefined(host.getOptionLabel?.(context) ?? (description ? `${text}, ${description}` : undefined))}
    aria-selected=${selected ? 'true' : 'false'}
    ?data-selected=${selected}
    ?data-highlight=${slot.minutes === marked}
    ?disabled=${disabled}
    @click=${() => {
      if (host.timeMultiple) host.emit('time-toggle', { time: text });
      else handlePickSlot(host, slot.hour, slot.minute);
    }}
    @pointerenter=${() => {
      host.emit('slot-hover', { time: text });
    }}
    @focus=${() => {
      host.emit('slot-hover', { time: text });
    }}
  >
    ${
      custom !== undefined
        ? custom
        : html`${text}${
            from === undefined
              ? nothing
              : html` <span part="slot-duration"
                  >(${durationLabel(slot.minutes - from, getFormatLocale(host))})</span
                >`
          }`
    }
  </button>`;
}

/** The slot closest to the time being typed, in minutes since midnight. */
function getTypedSlot(host: DateTimePickerHost, slots: ReturnType<typeof timeSlots>): number | undefined {
  if (!host.editing) return undefined;
  // Reading the text for the mark must not change what the last commit was read with.
  const readWith = host.parsedWith;
  const typed = parseText(host, host.editing);
  host.parsedWith = readWith;
  if (typed === 'empty' || !('wall' in typed)) return undefined;
  const { hour, minute } = wallParts(typed.wall);
  const wanted = hour * 60 + minute;
  return slots.reduce<number | undefined>(
    (best, slot) => (best === undefined || Math.abs(slot.minutes - wanted) < Math.abs(best - wanted) ? slot.minutes : best),
    undefined,
  );
}

/** Executes renderSlots for WarDateTimePicker. */
export function renderSlots(host: DateTimePickerHost, t: ReturnType<typeof wallParts> | undefined) {
  const slots = timeSlots(host.listInterval, host.listStart, host.listEnd);
  const from = minutesOf(host.durationFrom);
  const marked = getTypedSlot(host, slots);
  return html`<div
    class="time"
    part="time"
    role="group"
    aria-label=${host.getUi('time', 'Time')}
  >
    <div
      role="listbox"
      class="column slots"
      part="time-list"
      aria-multiselectable=${ifDefined(host.timeMultiple ? 'true' : undefined)}
      aria-label=${host.getUi('timeSlots', 'Time slots')}
    >
      ${slots.map((slot) => renderSlotButton(host, slot, t, from, marked))}
    </div>
  </div>`;
}

/** Executes renderChips for WarDateTimePicker. */
export function renderChips(host: DateTimePickerHost) {
  if (!host.showChips || !getMultiple(host)) return nothing;
  const days = host.getSelectedDates();
  if (!days.length) return nothing;
  const limit = host.chipLimit ?? days.length;
  const shown = days.slice(0, Math.max(0, limit));
  const hidden = days.length - shown.length;
  return html`<ul part="chips" aria-label=${host.getUi('selectedDates', 'Selected dates')}>
    ${shown.map(
      (day) =>
        html`<li part="chip" data-day=${day}>
          <span part="chip-label"
            >${host.chipText ? host.chipText(day) : formatDay(host, day)}</span
          >
          <button
            type="button"
            part="chip-remove"
            aria-label=${host.getUi('removeDate', `Remove ${formatDay(host, day)}`, { date: formatDay(host, day) })}
            ?disabled=${host.locked}
            @click=${() => {
              handleRemoveChip(host, day);
            }}
          >
            ×
          </button>
        </li>`,
    )}
    ${
      hidden > 0
        ? html`<li
            part="chips-more"
            title=${days
              .slice(shown.length)
              .map((d) => formatDay(host, d))
              .join(', ')}
          >
            +${hidden} more
          </li>`
        : nothing
    }
  </ul>`;
}

/** Renders the Today button. */
function renderTodayButton(host: DateTimePickerHost) {
  const wall = formatTodayWall(host);
  return html`<button
    type="button"
    part="today-button"
    ?disabled=${host.locked || host.blocked(wall, wall + DAY_MS - 1) || !!dayProblem(wall, handleRules(host))}
    @click=${() => {
      handleChooseToday(host);
    }}
  >
    ${host.todayLabel ?? host.getUi('today', host.i18n.message('dtpToday'))}
  </button>`;
}

/** Renders the Now button. */
function renderNowButton(host: DateTimePickerHost) {
  return html`<button
    type="button"
    part="now-button"
    ?disabled=${host.locked || handleNowTarget(host) === undefined}
    title=${ifDefined(handleNowTarget(host) === undefined ? host.getUi('nowUnavailable', 'The current time is not available') : undefined)}
    @click=${() => {
      handleChooseNow(host);
    }}
  >
    ${host.nowLabel ?? host.getUi('now', 'Now')}
  </button>`;
}

/** Renders the Clear button. */
function renderClearButton(host: DateTimePickerHost) {
  return html`<button
    type="button"
    part="clear-button"
    ?disabled=${host.locked}
    @click=${() => {
      handleClearFromPanel(host);
    }}
  >
    ${host.clearButtonLabel ?? host.getUi('clear', 'Clear')}
  </button>`;
}

/** Executes renderActions for WarDateTimePicker. */
export function renderActions(host: DateTimePickerHost) {
  if (host.renderActionBar)
    return html`<div class="actions" part="actions">
      ${host.renderActionBar({
        accept: host.onConfirm,
        cancel: host.onCancel,
        clear: () => {
          host.clear();
        },
        now: () => {
          handleChooseToday(host);
        },
      })}
    </div>`;
  const today = host.showTodayButton;
  const clear = host.showClearButton;
  const help = host.shortcutHelp;
  const now = host.showNowButton && host.mode !== 'date';
  if (!today && !clear && !help && !now) return nothing;
  return html`<div class="actions" part="actions">
    ${today ? renderTodayButton(host) : nothing}
    ${now ? renderNowButton(host) : nothing}
    ${clear ? renderClearButton(host) : nothing}
    ${help ? renderShortcutHelp(host) : nothing}
  </div>`;
}

// Moved; kept public at this path.
export { renderAsyncStatus } from './date-time-picker-render.js';
