export interface WarGridAssistantSource {
  readonly id: string;
  readonly title: string;
  readonly text: string;
}

/** Opt-in docs assistant: disabled by default, answers only from retrieved sources and cites them. */
export function createGridDocsAssistant(options: {
  enabled?: boolean;
  sources: readonly WarGridAssistantSource[];
}) {
  return {
    ask(question: string): { answer: string; sources: string[] } | undefined {
      if (!options.enabled) return undefined;
      const words = question
        .toLowerCase()
        .split(/\W+/)
        .filter((w) => w.length > 3);
      const hits = options.sources
        .map((s) => ({
          s,
          score: words.filter((w) => s.text.toLowerCase().includes(w)).length,
        }))
        .filter((h) => h.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 2);
      if (!hits.length)
        return {
          answer: 'No documentation matches this question.',
          sources: [],
        };
      return { answer: hits[0]!.s.text, sources: hits.map((h) => h.s.id) };
    },
  };
}
