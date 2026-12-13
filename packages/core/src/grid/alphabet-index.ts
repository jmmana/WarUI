export interface GridAlphabetIndex {
  readonly letters: { letter: string; available: boolean; firstRow: number }[];
}

/** Builds the fast-scroll index from the active ordering; unavailable letters stay listed but are disabled. */
export function gridBuildAlphabetIndex(
  values: readonly string[],
  alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
): GridAlphabetIndex {
  const first = new Map<string, number>();
  values.forEach((v, i) => {
    const k = (v[0] ?? '').toUpperCase();
    if (!first.has(k)) first.set(k, i);
  });
  return {
    letters: [...alphabet].map((l) => ({
      letter: l,
      available: first.has(l),
      firstRow: first.get(l) ?? -1,
    })),
  };
}

export function gridGetIndexKey(
  index: GridAlphabetIndex,
  rowIndex: number,
): string | undefined {
  let key: string | undefined;
  for (const l of index.letters)
    if (l.available && l.firstRow <= rowIndex) key = l.letter;
  return key;
}

/** Jump target row, or undefined when the letter is unavailable (no jump). */
export function gridJumpToIndex(
  index: GridAlphabetIndex,
  letter: string,
): number | undefined {
  const e = index.letters.find((l) => l.letter === letter.toUpperCase());
  return e?.available ? e.firstRow : undefined;
}
