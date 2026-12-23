import { listeners } from '../../components/button/button-strings.js';

/** Emits the strings change. */
export function emitStringsChange(): void {
  for (const listener of [...listeners]) listener();
}
