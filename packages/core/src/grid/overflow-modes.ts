export type WarGridOverflowMode = 'clip' | 'ellipsis' | 'wrap';

/** Applies an overflow mode to a text, reporting truncation so a hint can be shown. */
export function applyGridOverflow(
  text: string,
  mode: WarGridOverflowMode,
  maxChars: number,
) {
  if (mode === 'wrap' || text.length <= maxChars)
    return { text, truncated: false, hint: undefined as string | undefined };
  const shown =
    mode === 'ellipsis'
      ? `${text.slice(0, Math.max(0, maxChars - 1))}…`
      : text.slice(0, maxChars);
  return { text: shown, truncated: true, hint: text };
}
