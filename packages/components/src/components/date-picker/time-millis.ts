import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import { formatDigits } from './time-digits.js';
import { getStepValues } from './time-limits.js';
import type { TimeFieldController } from './time-field-controller.js';
import type { WarDatePicker } from './war-date-picker.js';

/** Longer lists draw only the entries around the ones in sight. */
const VIRTUAL = 100;
const WINDOW = 60;
const BEFORE = 20;

/** The precision of the values: milliseconds, seconds or minutes. */
export const getPrecision = (host: WarDatePicker): boolean | 'ms' =>
  host.showMilliseconds ? 'ms' : host.showSeconds;

/** The milliseconds of a time in seconds, 0 to 999. */
export const getMillis = (seconds: number): number =>
  Math.round(seconds * 1000) % 1000;

/** First entry drawn: set by scrolling, or around the chosen one. */
const scrolled = new WeakMap<WarDatePicker, number>();

function handleScroll(host: WarDatePicker, column: HTMLElement): void {
  const row = column.querySelector('button')?.offsetHeight;
  if (!row) return;
  const first = Math.max(0, Math.floor(column.scrollTop / row) - BEFORE);
  const before = scrolled.get(host);
  if (before !== undefined && Math.abs(before - first) < BEFORE / 2) return;
  scrolled.set(host, first);
  host.requestUpdate();
}

/** Arrows move one step and Page keys ten, through the whole list. */
function getKeyTarget(key: string, from: number, size: number) {
  const moves: Record<string, number> = {
    ArrowUp: from - 1,
    ArrowDown: from + 1,
    PageUp: from - 10,
    PageDown: from + 10,
    Home: 0,
    End: size - 1,
  };
  const to = moves[key];
  return to === undefined ? undefined : Math.min(size - 1, Math.max(0, to));
}

async function handleKey(
  event: KeyboardEvent,
  time: TimeFieldController,
  values: readonly number[],
): Promise<void> {
  const entry = event.target as HTMLElement;
  const size = values.length;
  const to = getKeyTarget(event.key, Number(entry.dataset['at']), size);
  if (to === undefined) return;
  event.preventDefault();
  event.stopPropagation();
  scrolled.delete(time.host);
  time.handleMillis(values[to]!);
  await time.host.updateComplete;
  time.host.renderRoot.querySelector<HTMLElement>(`[data-at="${to}"]`)?.focus();
}

/** Where the drawn part of the list begins, and the space around it. */
function getWindow(host: WarDatePicker, size: number, chosen: number) {
  if (size <= VIRTUAL) return { first: 0, count: size };
  const wanted = scrolled.get(host) ?? chosen - BEFORE;
  const first = Math.min(size - WINDOW, Math.max(0, wanted));
  return { first, count: WINDOW };
}

/** Room for the entries that are not drawn. */
const renderSpace = (rows: number) =>
  rows
    ? html`<div
        aria-hidden="true"
        style=${styleMap({ flex: 'none', height: `${rows * 2.25}rem` })}
      ></div>`
    : nothing;

function renderEntry(
  time: TimeFieldController,
  value: number,
  at: number,
  size: number,
  state: { selected: boolean; stop: boolean },
): TemplateResult {
  return html`<button
    type="button"
    role="option"
    data-at=${at}
    aria-posinset=${at + 1}
    aria-setsize=${size}
    aria-selected=${state.selected ? 'true' : 'false'}
    ?data-selected=${state.selected}
    ?disabled=${!time.host.isEditable}
    tabindex=${state.stop ? '0' : '-1'}
    @click=${() => time.handleMillis(value)}
  >
    ${formatDigits(time.host, String(value).padStart(3, '0'))}
  </button>`;
}

/** The column of milliseconds, on `millisecondStep`. */
export function renderMillis(
  time: TimeFieldController,
  seconds: number | undefined,
): TemplateResult {
  const { host } = time;
  const step = host.millisecondStep ?? 1;
  const values = getStepValues(step, 1000);
  const millis = seconds === undefined ? undefined : getMillis(seconds);
  const chosen = values.indexOf(millis ?? 0);
  const { first, count } = getWindow(host, values.length, chosen);
  return html`<div
    role="listbox"
    class="column millis"
    aria-label=${host.columnLabels?.millisecond ?? host.text('Milliseconds')}
    @keydown=${(event: KeyboardEvent) => void handleKey(event, time, values)}
    @scroll=${
      values.length > VIRTUAL
        ? (event: Event) =>
            handleScroll(host, event.currentTarget as HTMLElement)
        : nothing
    }
  >
    ${renderSpace(first)}
    ${repeat(
      values.slice(first, first + count),
      (value) => value,
      (value, index) =>
        renderEntry(time, value, first + index, values.length, {
          selected: value === millis,
          stop: first + index === Math.max(0, chosen),
        }),
    )}
    ${renderSpace(values.length - first - count)}
  </div>`;
}
