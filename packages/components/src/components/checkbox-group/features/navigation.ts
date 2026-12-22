/**
 * Roving focus, typeahead and shift-range selection by keyboard.
 * Roadmap IDs: CHECK-A02-F06, CHECK-A04-F11.
 */
import type {
  WarCheckboxGroup,
  WarCheckboxGroupOption,
} from '../war-checkbox-group.js';
import type { CheckboxGroupInternals } from './internals.js';

const displayValue = (value: unknown): string =>
  typeof value === 'string'
    ? value
    : typeof value === 'number' ||
        typeof value === 'boolean' ||
        typeof value === 'bigint'
      ? String(value)
      : value === null || value === undefined
        ? ''
        : 'Option';

/** Handles one key press on an option input: arrows, typeahead and range extension. */
export function handle(
  host: WarCheckboxGroup,
  event: KeyboardEvent,
  option: WarCheckboxGroupOption,
  index: number,
  inputs: HTMLInputElement[],
): void {
  const h = host as unknown as CheckboxGroupInternals;
  if (
    h.roving &&
    ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(event.key)
  ) {
    moveFocus(h, event, option, inputs);
    return;
  }
  if (
    h.roving &&
    event.key.length === 1 &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey
  ) {
    typeahead(h, event, option, inputs);
    return;
  }
  extendRange(h, event, option, index);
}

/** Moves focus to the next or previous enabled option. */
function moveFocus(
  h: CheckboxGroupInternals,
  event: KeyboardEvent,
  option: WarCheckboxGroupOption,
  inputs: HTMLInputElement[],
): void {
  event.preventDefault();
  const forward = h.textDirection === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  const direction = ['ArrowDown', forward].includes(event.key) ? 1 : -1;
  const options = h
    .flatten(h.visibleOptions(h.mappedOptions()))
    .filter((item) => !h.isDisabled(item));
  const current = options.findIndex((item) =>
    Object.is(item.value, option.value),
  );
  const next = options.length
    ? options[(current + direction + options.length) % options.length]
    : undefined;
  if (next) {
    const nextIndex = h
      .flatten(h.visibleOptions(h.mappedOptions()))
      .findIndex((item) => Object.is(item.value, next.value));
    inputs[nextIndex]?.focus();
  }
}

/** Focuses the next option whose label starts with the typed characters. */
function typeahead(
  h: CheckboxGroupInternals,
  event: KeyboardEvent,
  option: WarCheckboxGroupOption,
  inputs: HTMLInputElement[],
): void {
  h.typeahead += event.key.toLocaleLowerCase(h.localize.locale);
  if (h.typeaheadTimer) clearTimeout(h.typeaheadTimer);
  h.typeaheadTimer = setTimeout(() => {
    h.typeahead = '';
  }, 700);
  const options = h.flatten(h.visibleOptions(h.mappedOptions()));
  const start = options.findIndex((item) =>
    Object.is(item.value, option.value),
  );
  for (let offset = 1; offset <= options.length; offset++) {
    const candidateIndex = (start + offset) % options.length;
    const candidate = options[candidateIndex];
    if (
      candidate &&
      !h.isDisabled(candidate) &&
      (candidate.label ?? displayValue(candidate.value))
        .toLocaleLowerCase(h.localize.locale)
        .startsWith(h.typeahead)
    ) {
      inputs[candidateIndex]?.focus();
      break;
    }
  }
}

/** Extends the selection range with Shift and the arrow keys. */
function extendRange(
  h: CheckboxGroupInternals,
  event: KeyboardEvent,
  option: WarCheckboxGroupOption,
  index: number,
): void {
  if (
    !h.rangeSelect ||
    !event.shiftKey ||
    !['ArrowDown', 'ArrowUp'].includes(event.key)
  )
    return;
  event.preventDefault();
  if (h.rangeAnchor === undefined) h.rangeAnchor = option.value;
  const direction = event.key === 'ArrowDown' ? 1 : -1;
  const nextIndex = index + direction;
  const next = h.flatten(h.visibleOptions(h.mappedOptions()))[nextIndex];
  if (next && !h.isDisabled(next)) {
    h.toggle(next.value, true, true);
    h.renderRoot
      .querySelectorAll<HTMLInputElement>(
        '[data-value-index] input[type="checkbox"]',
      )
      [nextIndex]?.focus();
  }
}

/** The selection after Shift-click: the enabled options of the range are added or removed. */
export function getRangeValues(
  inRange: readonly WarCheckboxGroupOption[],
  selected: readonly unknown[],
  checked: boolean,
): unknown[] {
  const next = selected.filter(
    (item) => !inRange.some((option) => Object.is(option.value, item)),
  );
  if (checked) next.push(...inRange.map((option) => option.value));
  return next;
}
