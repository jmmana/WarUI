import {
  createVirtualizer,
  type WarVirtualizer,
  type WarVirtualizerOptions,
} from './virtual-scroller-core.js';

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
export function resolveWarMigrationSnippets(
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

export interface WarVirtualAdapterOptions {
  itemCount: number;
  itemSize: number | ((index: number) => number);
  overscanCount?: number;
  getScrollElement: WarVirtualizerOptions['getScrollElement'];
  /** Called with the rendered range, as the older libraries do. */
  onItemsRendered?: (range: { startIndex: number; stopIndex: number }) => void;
}

/** Marks the adapter as transitional, with a stated removal policy. */
export const warVirtualAdapterPolicy = {
  status: 'transitional',
  deprecatedIn: '1.0.0',
  removalPolicy:
    'Removed in the second major release after the one that deprecated it.',
} as const;

/**
 * A thin layer that maps the old option names onto the core, so a team can
 * switch in steps. It is transitional; see {@link warVirtualAdapterPolicy}.
 */
export function createWarVirtualAdapter(
  options: WarVirtualAdapterOptions,
): WarVirtualizer {
  return createVirtualizer({
    count: options.itemCount,
    estimateSize: options.itemSize,
    overscan: options.overscanCount ?? 2,
    getScrollElement: options.getScrollElement,
    onRangeChange: (range) =>
      options.onItemsRendered?.({
        startIndex: range.start,
        stopIndex: Math.max(range.start, range.end - 1),
      }),
  });
}

// ----------------------------------- F19: offline docs and privacy

/** What the docs site loads, exactly; the privacy page prints this list. */
export const warDocsPrivacyStatement = {
  loads: [
    'HTML, CSS and JavaScript from the docs origin',
    'Fonts and icons bundled with the docs build',
    'The WarUI package source, bundled',
  ],
  thirdParty: [] as string[],
  cookies: [] as string[],
  analytics: false,
} as const;

/** Lists the assets a built page loads from another origin. */
export function getWarExternalAssets(html: string, ownOrigin = ''): string[] {
  const out: string[] = [];
  const attribute =
    /\b(?:src|href|action|data)\s*=\s*["'](https?:)?\/\/([^"'\s/]+)[^"']*["']/giu;
  for (const match of html.matchAll(attribute)) {
    const [whole = '', , host = ''] = match;
    if (
      /\brel\s*=\s*["']?(canonical|alternate)/iu.test(
        html.slice(match.index - 40, match.index + whole.length),
      )
    )
      continue;
    if (host && host !== ownOrigin) out.push(host);
  }
  return [...new Set(out)];
}

export { resolveWarMigrationSnippets as checkWarMigrationSnippets };
export { getWarExternalAssets as findWarExternalAssets };
