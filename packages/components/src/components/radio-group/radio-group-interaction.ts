import { fold, normalizeDigits } from './logic.js';
import type { WarRadioGroupOption } from './types.js';
import type { RadioGroupHost } from './radio-group-host.js';
import type { WarRadioGroup } from './war-radio-group.js';

/** Executes inputs for WarRadioGroup. */
export function inputs(host: RadioGroupHost): HTMLInputElement[] {
  return [
    ...host.renderRoot.querySelectorAll<HTMLInputElement>(
      'input[type="radio"]',
    ),
  ];
}

/** Executes moveTo for WarRadioGroup. */
export function moveTo(host: RadioGroupHost, item: WarRadioGroupOption): void {
  host.active = item.value;
  if (host.virtual) {
    const at = host.visible.indexOf(item);
    const scroller = host.renderRoot.querySelector('.scroller');
    host.scrollStart = Math.max(at - 3, 0);
    if (scroller) scroller.scrollTop = host.scrollStart * host.itemHeight;
    host.performUpdate();
  }
  host.inputs()
    .find((input) => input.value === item.value)
    ?.focus();
  if (host.selectOnFocus && !host.confirmSelection) {
    if (item.value !== host.value) host.choose(item.value);
  }
  host.requestUpdate();
}

/** Executes gridColumns for WarRadioGroup. */
export function gridColumns(host: RadioGroupHost): number {
  if (host.layout !== 'grid') return 1;
  return Math.max(host.columns, 1);
}

/** Computes the next radio option for arrows, Home/End, numeric shortcuts, or typeahead. */
function resolveRadioKeyTarget(host: RadioGroupHost, event: KeyboardEvent, target: HTMLInputElement): WarRadioGroupOption | '__handled__' | '__ignore__' | undefined {
  const enabled = host.visible.filter((item) => !host.isOff(item));
  const at = enabled.findIndex((item) => item.value === target.value);
  const rtl = host.direction === 'rtl';
  const columns = host.gridColumns();
  const steps: Record<string, number> = {
    ArrowDown: columns,
    ArrowUp: -columns,
    ArrowRight: rtl ? -1 : 1,
    ArrowLeft: rtl ? 1 : -1,
  };
  const step = steps[event.key];
  let next: WarRadioGroupOption | undefined;
  if (step !== undefined)
    next = enabled[(at + step + enabled.length * columns) % enabled.length];
  else if (event.key === 'Home') next = enabled[0];
  else if (event.key === 'End') next = enabled.at(-1);
  else if (host.shortcuts && /^[1-9]$/.test(normalizeDigits(event.key))) {
    next = host.visible[Number(normalizeDigits(event.key)) - 1];
    if (next && host.isOff(next)) next = undefined;
    if (next) {
      event.preventDefault();
      host.focusOption(next.value);
      host.choose(next.value);
    }
    return '__handled__';
  } else if (host.typeahead && event.key.length === 1) {
    const now = host.clock();
    if (now - host.typedAt > host.typeaheadDelay) host.typed = '';
    host.typedAt = now;
    host.typed += fold(event.key);
    next = enabled.find((item) =>
      fold(item.label ?? item.value).startsWith(host.typed),
    );
  } else return '__ignore__';
  return next;
}

/** Executes handleKey for WarRadioGroup. */
export function handleKey(host: RadioGroupHost, event: KeyboardEvent): void {
  const target = event.target as HTMLInputElement;
  if (event.key === 'Escape' && host.tip) {
    host.tip = '';
    event.preventDefault();
    return;
  }
  if (target.type !== 'radio') return;
  if (
    (event.ctrlKey || event.metaKey) &&
    !event.shiftKey &&
    event.key.toLowerCase() === 'z'
  ) {
    event.preventDefault();
    host.undo();
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === ' ' || event.key === 'Enter') {
    const enter = event.key === 'Enter';
    if (enter && !host.enterToSelect && host.selectOnFocus) return;
    event.preventDefault();
    host.choose(target.value);
    return;
  }
  const next = resolveRadioKeyTarget(host, event, target);
  if (next === '__handled__' || next === '__ignore__') return;
  event.preventDefault();
  if (next) host.moveTo(next);
}
