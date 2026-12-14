export interface WarGridFaqEntry {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
  readonly links?: readonly string[];
}

/** Searchable FAQ with stable anchors; unknown ids resolve to undefined. */
export function createGridFaq(entries: readonly WarGridFaqEntry[]) {
  return {
    anchor: (id: string) => `#faq-${id}`,
    get: (id: string) => entries.find((e) => e.id === id),
    search(query: string): WarGridFaqEntry[] {
      const words = query.toLowerCase().split(/\s+/).filter(Boolean);
      return entries.filter((e) =>
        words.every((w) =>
          `${e.question} ${e.answer}`.toLowerCase().includes(w),
        ),
      );
    },
    duplicateIds: () =>
      entries.map((e) => e.id).filter((id, i, a) => a.indexOf(id) !== i),
  };
}
