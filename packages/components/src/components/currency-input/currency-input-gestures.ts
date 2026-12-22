/** Live thousands grouping while typing and the label scrub of the currency input. */
import type { ReactiveController } from 'lit';
import type { CurrencyInputHost } from './currency-input-host.js';

type GestureHost = CurrencyInputHost & {
  separators: () => { decimal: string; group: string };
  draft: string;
};

/** Regroups the thousands of the typed text and keeps the caret beside its digit. */
function formatTypedDigits(host: GestureHost, event: Event): void {
  const input = event.target as HTMLInputElement;
  if (!host.liveFormat || input.tagName !== 'INPUT') return;
  if ((event as InputEvent).isComposing) return;
  const { decimal, group } = host.separators();
  const text = input.value.split(group).join('');
  const match = /^(-?)(\d+)(.*)$/.exec(text);
  if (!match || (match[3] && !match[3].startsWith(decimal))) return;
  const [, sign = '', whole = '', rest = ''] = match;
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, group);
  const next = sign + grouped + rest;
  if (next === input.value) return;
  const caret = input.selectionStart ?? input.value.length;
  let kept = input.value.slice(0, caret).split(group).join('').length;
  let index = 0;
  while (index < next.length && kept > 0) if (next[index++] !== group) kept--;
  input.value = next;
  input.setSelectionRange(index, index);
  host.draft = next;
}

/** The listeners of one host: typing, and dragging the label to step the amount. */
function createListeners(host: GestureHost): [string, (event: Event) => void][] {
  let scrubFrom: number | null = null;
  const typed = (event: Event) => formatTypedDigits(host, event);
  const down = (event: Event) => {
    const { clientX, pointerId, target } = event as PointerEvent;
    const label = (target as Element).closest?.('[part~="label"]');
    if (!host.scrub || !label) return;
    event.preventDefault();
    label.setPointerCapture?.(pointerId);
    scrubFrom = clientX;
  };
  const move = (event: Event) => {
    if (scrubFrom === null) return;
    // One step for every eight pixels, the same as one arrow key press.
    const steps = Math.trunc(((event as PointerEvent).clientX - scrubFrom) / 8);
    if (!steps) return;
    scrubFrom += steps * 8;
    host.stepBy(steps);
  };
  const up = () => (scrubFrom = null);
  return [
    ['input', typed],
    ['pointerdown', down],
    ['pointermove', move],
    ['pointerup', up],
    ['pointercancel', up],
  ];
}

/** The controller that adds these listeners to the shadow root while the host is connected. */
export function createController(host: GestureHost): ReactiveController {
  const listeners = createListeners(host);
  return {
    hostConnected() {
      for (const [type, listener] of listeners) host.shadowRoot?.addEventListener(type, listener);
    },
    hostDisconnected() {
      for (const [type, listener] of listeners) host.shadowRoot?.removeEventListener(type, listener);
    },
  };
}
