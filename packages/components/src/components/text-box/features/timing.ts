import type { WarTextBox } from '../war-text-box.js';
import { TextBoxEmitter } from '../text-box-emit.js';
import type { TextBoxInternals } from './internals.js';

const emitters = new WeakMap<WarTextBox, TextBoxEmitter>();

function emitter(host: WarTextBox): TextBoxEmitter {
  let found = emitters.get(host);
  if (!found) {
    const self = host as unknown as TextBoxInternals;
    found = new TextBoxEmitter(
      (value) => self.emit('debounced-value-change', { value }),
      (value) => self.emit('throttled-value-change', { value }),
    );
    emitters.set(host, found);
  }
  return found;
}

/** Debounced and throttled copies of a user edit. */
export function push(host: WarTextBox, value: string): void {
  const self = host as unknown as TextBoxInternals;
  if (host.testMode) {
    if (host.debounceMs) self.emit('debounced-value-change', { value });
    if (host.throttleMs) self.emit('throttled-value-change', { value });
  } else
    emitter(host).push(
      value,
      host.debounceMs,
      host.throttleMs,
      !host.noThrottleTrailing,
    );
}

export function pending(host: WarTextBox): boolean {
  return emitters.get(host)?.pending ?? false;
}

export function flush(host: WarTextBox): void {
  emitters.get(host)?.flush();
}

export function cancel(host: WarTextBox): void {
  emitters.get(host)?.cancel();
}
