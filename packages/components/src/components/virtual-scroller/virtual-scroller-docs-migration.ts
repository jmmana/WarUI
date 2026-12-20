// ------------------------------------- F17 and F18: migration guides

export interface WarMigrationConcept {
  concept: string;
  /** What a fixed-size windowing library calls it, in plain words. */
  before: string;
  warui: string;
  /** A snippet that runs against a `scroller` variable. */
  snippet: string;
  difference?: string;
}

/** Concept map for fixed-size windowing components, written from behaviour. */
export const warFixedSizeMigration: WarMigrationConcept[] = [
  {
    concept: 'sizing',
    before: 'a number of items and one height per item',
    warui: 'items + itemSize',
    snippet: 'scroller.itemSize = 40;',
  },
  {
    concept: 'callbacks',
    before: 'a callback with the rendered range',
    warui: 'war-rangechange',
    snippet:
      "scroller.addEventListener('war-rangechange', (e) => void e.detail);",
    difference:
      'The range includes the overscan rows, and visibleStart and visibleEnd tell the rows on screen.',
  },
  {
    concept: 'refs',
    before: 'refs to the outer and the inner element',
    warui: 'viewport element',
    snippet: "const viewport = scroller.shadowRoot.querySelector('.viewport');",
  },
  {
    concept: 'imperative scroll',
    before: 'a method that scrolls to an item',
    warui: 'scrollToIndex',
    snippet: "void scroller.scrollToIndex(500, { align: 'center' });",
    difference:
      'The call returns a promise that settles when the row is placed.',
  },
];

/** Concept map for headless and measured-row libraries. */
export const warHeadlessMigration: WarMigrationConcept[] = [
  {
    concept: 'row measurement',
    before: 'calling a measure function from every row',
    warui: 'measureItems',
    snippet: 'scroller.measureItems = true;',
  },
  {
    concept: 'size cache',
    before: 'a cache of measured sizes you keep',
    warui: 'getSizeCacheSnapshot',
    snippet: 'const cache = scroller.getSizeCacheSnapshot();',
    difference: 'Sizes are keyed by item key, so they survive reordering.',
  },
  {
    concept: 'keys',
    before: 'a key function used by the glue code',
    warui: 'getItemKey',
    snippet: 'scroller.getItemKey = (item) => item.id;',
    difference:
      'A key is required for measured rows; the index is the fallback.',
  },
];

/** Checks that every snippet is balanced and talks to the scroller. */
export function checkWarMigrationSnippets(
  concepts: readonly WarMigrationConcept[],
): string[] {
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  return concepts
    .filter((entry) => {
      const stack: string[] = [];
      for (const ch of entry.snippet) {
        if ('([{'.includes(ch)) stack.push(ch);
        else if (ch in pairs && stack.pop() !== pairs[ch]) return true;
      }
      return stack.length > 0 || !entry.snippet.includes('scroller');
    })
    .map((entry) => entry.concept);
}
