import type { WarPasswordInput } from '../war-password-input.js';
import { renderKeyboard } from '../panels.js';

interface Internals {
  view(): Parameters<typeof renderKeyboard>[0];
  blocked: boolean;
  maxLength: number;
  value: string;
  shift: boolean;
  emit(name: string, detail: unknown): void;
}

/** Applies one key of the on-screen keyboard to the field. */
function applyKey(host: Internals, key: string): void {
  if (host.blocked) return;
  if (key === 'shift') {
    host.shift = !host.shift;
    return;
  }
  if (key === 'backspace') host.value = [...host.value].slice(0, -1).join('');
  else if (!host.maxLength || host.value.length < host.maxLength)
    host.value += key;
  host.emit('input', null);
}

/** Renders the on-screen keyboard for the field. */
export function render(host: WarPasswordInput) {
  const inner = host as unknown as Internals;
  return renderKeyboard(inner.view(), inner.shift, (key) =>
    applyKey(inner, key),
  );
}
