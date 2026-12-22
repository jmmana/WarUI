/** Character counting and counter texts. */

/** Pure text helpers used by WarTextBox: masks, filters, counting. */

export type CountMode =
  | 'character'
  | 'grapheme'
  | 'codepoint'
  | 'utf16'
  | 'word'
  | 'byte';

export function count(text: string, mode: CountMode): number {
  if (mode === 'word')
    return Array.from(
      new Intl.Segmenter(undefined, { granularity: 'word' }).segment(text),
    ).filter((part) => part.isWordLike).length;
  if (mode === 'byte') return new TextEncoder().encode(text).length;
  if (mode === 'utf16') return text.length;
  if (mode === 'codepoint') return Array.from(text).length;
  return Array.from(new Intl.Segmenter().segment(text)).length;
}

export type CounterFormat = 'used' | 'remaining';

export function counterText(
  used: number,
  max: number | undefined,
  format: CounterFormat,
): string {
  if (max === undefined) return String(used);
  return format === 'remaining' ? String(max - used) : `${used} / ${max}`;
}

/** Returns the severity of the counter near the limit. */
export function counterState(
  used: number,
  max: number | undefined,
): 'ok' | 'warning' | 'over' {
  if (max === undefined) return 'ok';
  if (used > max) return 'over';
  return used >= max * 0.9 ? 'warning' : 'ok';
}
