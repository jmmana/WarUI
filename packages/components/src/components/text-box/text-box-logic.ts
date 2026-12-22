/** Normalises every line ending to LF. */
export function normaliseLineEndings(text: string): string {
  return text.replace(/\r\n?/g, '\n');
}

export { applyMask, maskPlaceholder, type WarTextBoxMaskTokens, type MaskResult } from './text-box-mask.js';

export { filterCharacters, transformCase } from './text-box-text-rules.js';

export { count, counterText, counterState, type CountMode, type CounterFormat } from './text-box-count.js';
