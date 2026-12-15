import type { WarTextBox } from '../war-text-box.js';
import { filterCharacters, transformCase } from '../text-box-logic.js';
import { cleanPaste, westernDigits } from '../text-box-extras.js';

/** Case, allowed characters, trim, digits and Unicode form of typed text. */
export function clean(host: WarTextBox, text: string): string {
  let next = transformCase(text, host.textCase);
  if (host.allowedChars) next = filterCharacters(next, host.allowedChars);
  if (host.trim === 'input') next = next.trim();
  if (host.normalizeDigits) next = westernDigits(next);
  if (host.unicodeForm) next = next.normalize(host.unicodeForm);
  return next;
}

/** The text to insert for a paste, or undefined to let the browser paste. */
export function pasted(
  host: WarTextBox,
  event: ClipboardEvent,
): string | undefined {
  if (!host.cleanPaste && !host.pasteTransform) return undefined;
  let text = event.clipboardData?.getData('text/plain') ?? '';
  if (host.cleanPaste) text = cleanPaste(text, host.multiline);
  if (host.pasteTransform) text = host.pasteTransform(text);
  return text;
}
