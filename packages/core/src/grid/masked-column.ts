/** Masks a value for display, keeping the last visible characters. */
export function maskGridValue(
  value: string,
  glyph = '•',
  visibleTail = 0,
): string {
  const keep = Math.min(visibleTail, value.length);
  return glyph.repeat(value.length - keep) + value.slice(value.length - keep);
}

/** Reveal controller: a revealed cell re-masks after the duration; canReveal gates the action. */
export function createGridMaskReveal(
  durationMs: number,
  canReveal: (id: string) => boolean = () => true,
  now: () => number = Date.now,
) {
  const until = new Map<string, number>();
  return {
    reveal(id: string): boolean {
      if (!canReveal(id)) return false;
      until.set(id, now() + durationMs);
      return true;
    },
    isRevealed: (id: string) => (until.get(id) ?? 0) > now(),
  };
}
