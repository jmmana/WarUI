import type { WarButtonShortcut } from '../../components/button/button-content.js';
import { MAC_KEYS } from '../../components/button/button-content.js';

/** Parses `Mod+S` into visible keys and an `aria-keyshortcuts` value. */
export function parseButtonShortcut(
  shortcut: string,
  mac: boolean,
): WarButtonShortcut {
  const parts = shortcut
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean);
  const keys: string[] = [];
  const aria: string[] = [];
  for (const part of parts) {
    const lower = part.toLowerCase();
    if (lower === 'mod') {
      keys.push(mac ? '⌘' : 'Ctrl');
      aria.push(mac ? 'Meta' : 'Control');
      continue;
    }
    keys.push((mac && MAC_KEYS[lower]) || part);
    aria.push(lower === 'ctrl' ? 'Control' : part);
  }
  return { keys, aria: aria.join('+') };
}
