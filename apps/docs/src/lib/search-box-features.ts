import type { Suggestion } from '@warlockcode/warui';

/** Extra set-up of a WarSearchBox example beyond its attributes. */
export interface SearchBoxExtras {
  /** Light-DOM markup rendered next to the box (a page region to search). */
  html?: string;
  /** Simulated async source of suggestions (no real server is involved). */
  provider?: 'slow' | 'fail' | 'merge';
  /** Generates this many suggestions instead of listing them. */
  many?: number;
  lang?: string;
  dir?: 'rtl' | 'ltr';
  /** Renders this many independent boxes. */
  instances?: number;
  /** Adds a copy of the element class under this other tag name. */
  copyTag?: string;
  /** Logs the last event detail under the box. */
  log?: 'war-search' | 'war-select' | 'war-input';
  /** Marks a custom suggestion template. */
  template?: boolean;
}

export const PAGE_REGION =
  '<article id="doc"><p>Alpha beta gamma. The alpha release of WarUI ships beta tools.</p><p>Gamma rays and alpha waves.</p></article>';
export const ITEM_LIST =
  '<ul><li class="item">Alpha report</li><li class="item">Beta report</li><li class="item">Gamma summary</li><li class="item">Alpha notes</li></ul>';
export const TABLE =
  '<table><tbody><tr class="item"><td>Ana</td><td>Sales</td></tr><tr class="item"><td>Luis</td><td>Design</td></tr><tr class="item"><td>Ana María</td><td>Support</td></tr></tbody></table>';

const wait = (ms: number, signal: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('aborted', 'AbortError'));
    });
  });

const WORDS = ['apple', 'apricot', 'banana', 'blueberry', 'cherry', 'grape'];

/** Local async functions that stand in for a back end in the docs. */
export function demoProvider(
  kind: 'slow' | 'fail' | 'merge',
): (query: string, signal: AbortSignal) => Promise<Suggestion[]> {
  return async (query, signal) => {
    await wait(300, signal);
    if (kind === 'fail') throw new Error('The demo server is unavailable');
    const hits = WORDS.filter((word) => word.includes(query.toLowerCase()));
    if (kind === 'slow') return hits.map((label) => ({ label }));
    return [
      ...hits.map((label) => ({ label, group: 'Fruit' })),
      { label: `${query} (web)`, group: 'Web', detail: 'second source' },
    ];
  };
}

/** A large list of generated suggestions for scale demos. */
export function manySuggestions(count: number): string {
  return Array.from({ length: count }, (_, index) => `Item ${index + 1}`).join(
    '; ',
  );
}
