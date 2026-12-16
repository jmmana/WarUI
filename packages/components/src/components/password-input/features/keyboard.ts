import type { WarPasswordInput } from '../war-password-input.js';
import { renderKeyboard } from '../panels.js';

interface Internals {
  view(): Parameters<typeof renderKeyboard>[0];
  shift: boolean;
  press(key: string): void;
}

export function render(host: WarPasswordInput) {
  const inner = host as unknown as Internals;
  return renderKeyboard(inner.view(), inner.shift, (key) => inner.press(key));
}
