import { isDevelopment } from '../listbox/dev.js';
import { graphemeLength } from '../listbox/text-normalizer.js';

/** What the palette shows while the query is shorter than `minQueryLength`. */
export type BelowMinContent = 'hint' | 'recent' | 'none';

export interface ParsedQuery {
  /** The mode prefix (`>`, `@`, `#`, `:`), normalized to ASCII, or `undefined`. */
  prefix: string | undefined;
  /** The query without the prefix, trimmed. */
  text: string;
}

export const DEFAULT_PREFIXES: readonly string[] = ['>', '@', '#', ':'];

/** Full-width forms typed through an IME are folded to their ASCII prefix. */
const FULL_WIDTH_PREFIXES: Readonly<Record<string, string>> = {
  '＞': '>',
  '＠': '@',
  '＃': '#',
  '：': ':',
};

/**
 * Splits a query into its mode prefix and text. Only the first non-whitespace character can be
 * a prefix; full-width forms (`＞`) are normalized to the ASCII character (`>`).
 */
export function parseQuery(
  query: string,
  prefixes: readonly string[] = DEFAULT_PREFIXES,
): ParsedQuery {
  const trimmed = query.trim();
  const first = trimmed.charAt(0);
  const folded = FULL_WIDTH_PREFIXES[first] ?? first;
  if (first !== '' && prefixes.includes(folded)) {
    return { prefix: folded, text: trimmed.slice(1).trim() };
  }
  return { prefix: undefined, text: trimmed };
}

/**
 * `true` for a keydown that belongs to an IME: `isComposing`, or the legacy `keyCode` 229 that
 * Safari still reports on the final keydown after it has already fired `compositionend`.
 */
export function isImeKeydown(event: {
  isComposing?: boolean;
  keyCode?: number;
}): boolean {
  return event.isComposing === true || event.keyCode === 229;
}

export interface SearchInputOptions {
  /** Called with the query as typed and its parsed prefix/text. */
  onSearch: (query: string, detail: ParsedQuery) => void;
  /** Wait after the last input before searching. Default 0 (search on every input). */
  debounceMs?: number;
  /**
   * Search at most once per interval while typing: the first input runs at once, later inputs
   * are collapsed into one trailing call with the final query. When both `throttleMs` and
   * `debounceMs` are set, throttle wins and a development warning is logged.
   */
  throttleMs?: number;
  /**
   * No search below this many grapheme clusters, measured on the trimmed query without its
   * prefix. Default 0 (always search).
   */
  minQueryLength?: number;
  /** Per-prefix thresholds. Default `{ ':': 1 }` (go-to-line). Merged with this option. */
  modeMinQueryLength?: Readonly<Record<string, number>>;
  /** Content to show below the threshold. Default `'hint'`. */
  belowMinContent?: BelowMinContent;
  /** Recognized mode prefixes. Default `> @ # :`. */
  prefixes?: readonly string[];
  /** Search with intermediate IME text. Default `false`. */
  searchDuringComposition?: boolean;
  /** Fires when the query crosses the minimum length, in either direction. */
  onBelowMinChange?: (below: boolean) => void;
  onCompositionStart?: () => void;
  onCompositionEnd?: (text: string) => void;
}

/**
 * Framework-free behaviour of a command palette query input: debounce or throttle, minimum
 * length, prefix parsing and IME composition safety. The host forwards `input`,
 * `compositionstart`, `compositionend` and `keydown` events.
 */
export class SearchInput {
  private query = '';
  private composing = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private lastRunAt = Number.NEGATIVE_INFINITY;
  private lastSearched: string | undefined;
  private below: boolean;

  constructor(private readonly options: SearchInputOptions) {
    if (this.throttleMs > 0 && (options.debounceMs ?? 0) > 0) {
      if (isDevelopment()) {
        console.warn(
          '[warui] Both throttleMs and debounceMs are set; throttleMs wins and debounceMs is ignored.',
        );
      }
    }
    this.below = this.isBelow('');
  }

  /** An IME composition is in progress. */
  get isComposing(): boolean {
    return this.composing;
  }

  /** The current query is shorter than the minimum, so nothing is searched. */
  get isBelowMinimum(): boolean {
    return this.below;
  }

  get belowMinContent(): BelowMinContent {
    return this.options.belowMinContent ?? 'hint';
  }

  /** Feeds the current text of the input (typed, pasted or committed). */
  setQuery(text: string): void {
    this.query = text;
    const below = this.isBelow(text);
    if (below !== this.below) {
      this.below = below;
      this.options.onBelowMinChange?.(below);
    }
    if (below) {
      this.clearTimer();
      this.lastSearched = undefined;
      return;
    }
    if (this.composing && !this.options.searchDuringComposition) return;
    this.schedule();
  }

  compositionStart(): void {
    this.composing = true;
    // A search planned before composition began would run with stale intermediate text.
    if (!this.options.searchDuringComposition) this.clearTimer();
    this.options.onCompositionStart?.();
  }

  /** Ends composition and searches once with the committed text. */
  compositionEnd(text: string): void {
    this.composing = false;
    this.options.onCompositionEnd?.(text);
    this.setQuery(text);
  }

  /**
   * `true` when a keydown must be left to the IME: no execute, no arrow navigation and no close.
   * Covers the Safari order where `compositionend` comes before the final keydown.
   */
  shouldIgnoreKey(event: { isComposing?: boolean; keyCode?: number }): boolean {
    return this.composing || isImeKeydown(event);
  }

  dispose(): void {
    this.clearTimer();
  }

  private get throttleMs(): number {
    const value = this.options.throttleMs ?? 0;
    return value > 0 ? value : 0;
  }

  private isBelow(query: string): boolean {
    const { prefix, text } = parseQuery(query, this.options.prefixes);
    const modes = { ':': 1, ...this.options.modeMinQueryLength };
    const min =
      (prefix === undefined ? undefined : modes[prefix]) ??
      this.options.minQueryLength ??
      0;
    return graphemeLength(text) < min;
  }

  private schedule(): void {
    const throttle = this.throttleMs;
    if (throttle > 0) {
      this.throttled(throttle);
      return;
    }
    this.clearTimer();
    const debounce = Math.max(0, this.options.debounceMs ?? 0);
    if (debounce === 0) {
      this.fire();
      return;
    }
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.fire();
    }, debounce);
  }

  private throttled(throttle: number): void {
    // A trailing call is already planned; it reads the latest query when it runs.
    if (this.timer !== undefined) return;
    const wait = this.lastRunAt + throttle - Date.now();
    if (wait <= 0) {
      this.fire();
      return;
    }
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.throttled(throttle);
    }, wait);
  }

  private fire(): void {
    const query = this.query;
    if (this.isBelow(query)) return;
    if (this.composing && !this.options.searchDuringComposition) return;
    if (query === this.lastSearched) return;
    this.lastSearched = query;
    this.lastRunAt = Date.now();
    this.options.onSearch(query, parseQuery(query, this.options.prefixes));
  }

  private clearTimer(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  }
}