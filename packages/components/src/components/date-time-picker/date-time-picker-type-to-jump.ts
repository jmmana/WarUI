/** Month (1–12) whose name starts with the typed letters, or a four-digit year. */
export function getTypeToJumpTarget(
  buffer: string,
  months: readonly string[],
): { month: number } | { year: number } | undefined {
  if (/^\d{4}$/.test(buffer)) return { year: Number(buffer) };
  if (/^\d+$/.test(buffer)) return undefined;
  const found = getMonthsStarting(buffer, months)[0];
  if (found !== undefined) return { month: found };
  // The same letter again goes to the next month that starts with it.
  const letters = [...getFoldedText(buffer)];
  if (letters.length < 2 || letters.some((letter) => letter !== letters[0]))
    return undefined;
  const same = getMonthsStarting(letters[0]!, months);
  const next = same[(letters.length - 1) % same.length];
  return next === undefined ? undefined : { month: next };
}

/** Text without accents or case, to compare what is typed with a month name. */
function getFoldedText(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase();
}

/** The months (1–12) whose name starts with the text. */
function getMonthsStarting(text: string, months: readonly string[]): number[] {
  const start = getFoldedText(text);
  return months.flatMap((name, i) =>
    getFoldedText(name).startsWith(start) ? [i + 1] : [],
  );
}
