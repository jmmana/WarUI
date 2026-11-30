import type { OptionItem } from './options.js';
import { SearchEngine, type SearchHit } from './search-engine.js';

export interface HighlightSegment {
  text: string;
  match: boolean;
}

/**
 * Splits text into matched and unmatched segments from `[start, end)` ranges in that same
 * text. Overlapping and out-of-range ranges are merged and clamped. Segments are plain text:
 * render them as text nodes, never as HTML.
 */
export function highlightSegments(
  text: string,
  ranges: readonly (readonly [number, number])[],
): HighlightSegment[] {
  const sorted = ranges
    .map(
      ([s, e]) =>
        [Math.max(0, s), Math.min(text.length, e)] as [number, number],
    )
    .filter(([s, e]) => e > s)
    .sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const range of sorted) {
    const last = merged[merged.length - 1];
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else merged.push([...range]);
  }
  const out: HighlightSegment[] = [];
  let cursor = 0;
  for (const [s, e] of merged) {
    if (s > cursor) out.push({ text: text.slice(cursor, s), match: false });
    out.push({ text: text.slice(s, e), match: true });
    cursor = e;
  }
  if (cursor < text.length)
    out.push({ text: text.slice(cursor), match: false });
  return out.length > 0 ? out : [{ text, match: false }];
}

export type SelectedVisibility = 'keep' | 'hide' | 'top';

export type ResetEvent = 'close' | 'blur' | 'select' | 'clear';

export type EmptyKind = 'none' | 'belowMinimum' | 'allSelected' | undefined;

export interface MultiSearchConfig<T> {
  engine: SearchEngine<T>;
  /** Whether an option is currently selected. */
  isSelected: (option: OptionItem<T>) => boolean;
  /** Selected options among the results: stay in place (`keep`), disappear, or move on top. */
  selectedVisibility?: SelectedVisibility;
  /** Keep the typed query after a selection. Default `true`. */
  keepQueryOnSelect?: boolean;
  /** Events that clear the query. Default `['close', 'blur']`. */
  resetOn?: readonly ResetEvent[];
  /** Results shown before "show more". */
  pageSize?: number;
  /** A matcher that replaces the engine: a score above 0 (or `true`) keeps the option. */
  customMatch?: (query: string, option: OptionItem<T>) => number | boolean;
  onAnnounce?: (message: string) => void;
  onQueryChange?: (query: string, source: 'user' | 'api' | 'reset') => void;
}

/**
 * Ties search to selection for a multi-select: results with selected options kept, hidden or
 * pinned, query lifecycle, "show more", select-all-filtered and the empty-state kind.
 */
export class MultiSearchController<T> {
  private config: MultiSearchConfig<T>;
  private text = '';
  private hits: SearchHit<T>[] = [];
  private visible = Number.POSITIVE_INFINITY;
  private below = false;

  constructor(config: MultiSearchConfig<T>) {
    this.config = config;
    this.visible = config.pageSize ?? Number.POSITIVE_INFINITY;
    this.run();
  }

  get query(): string {
    return this.text;
  }

  /** All matches after the selected-visibility rule. */
  get matches(): readonly SearchHit<T>[] {
    return this.hits;
  }

  /** The matches currently shown (paged). */
  get shown(): readonly SearchHit<T>[] {
    return this.hits.slice(0, this.visible);
  }

  get hiddenCount(): number {
    return Math.max(0, this.hits.length - this.visible);
  }

  /** Why the list is empty, if it is. */
  get emptyKind(): EmptyKind {
    if (this.below) return 'belowMinimum';
    if (this.hits.length > 0) return undefined;
    const all = this.config.engine.search(this.text).hits;
    return all.length > 0 && all.every((h) => this.config.isSelected(h.option))
      ? 'allSelected'
      : 'none';
  }

  /** Types a query (the user) or sets it from code (`api`). Resets paging. */
  setQuery(query: string, source: 'user' | 'api' = 'user'): void {
    if (query === this.text) return;
    this.text = query;
    this.visible = this.config.pageSize ?? Number.POSITIVE_INFINITY;
    this.run();
    this.config.onQueryChange?.(query, source);
  }

  /** Re-runs the search, for example after the selection or the options changed. */
  refresh(): void {
    this.run();
  }

  showMore(count = this.config.pageSize ?? this.hits.length): void {
    this.visible = Math.min(
      this.hits.length,
      this.visible + Math.max(1, count),
    );
  }

  /** The user selected an option: applies `keepQueryOnSelect` and `resetOn`. */
  notify(event: ResetEvent): void {
    const resets = this.config.resetOn ?? ['close', 'blur'];
    const clearsOnSelect =
      event === 'select' && this.config.keepQueryOnSelect === false;
    if ((resets.includes(event) || clearsOnSelect) && this.text !== '') {
      this.text = '';
      this.visible = this.config.pageSize ?? Number.POSITIVE_INFINITY;
      this.run();
      this.config.onQueryChange?.('', 'reset');
    } else if (event === 'select') this.run();
  }

  /** Options "select all" would add: every selectable, unselected match (not just shown ones). */
  selectAllFiltered(
    isSelectable: (option: OptionItem<T>) => boolean = () => true,
  ): OptionItem<T>[] {
    return this.config.engine
      .search(this.text)
      .hits.map((h) => h.option)
      .filter((o) => isSelectable(o) && !this.config.isSelected(o));
  }

  private run(): void {
    const { engine, isSelected, customMatch } = this.config;
    let hits: SearchHit<T>[];
    this.below = false;
    if (customMatch) {
      hits = [];
      for (const option of this.allOptions()) {
        const result = customMatch(this.text, option);
        const score = typeof result === 'number' ? result : result ? 1 : 0;
        if (score > 0) hits.push({ option, score, ranges: [], field: 0 });
      }
      hits.sort((a, b) => b.score - a.score);
    } else {
      const outcome = engine.search(this.text);
      this.below = outcome.belowMinimum;
      hits = outcome.hits;
    }
    const mode = this.config.selectedVisibility ?? 'keep';
    if (mode === 'hide') hits = hits.filter((h) => !isSelected(h.option));
    else if (mode === 'top') {
      hits = [
        ...hits.filter((h) => isSelected(h.option)),
        ...hits.filter((h) => !isSelected(h.option)),
      ];
    }
    this.hits = hits;
    const count = hits.length;
    if (this.text.trim() !== '' && !this.below) {
      this.config.onAnnounce?.(
        count === 0
          ? 'No results'
          : `${count} ${count === 1 ? 'result' : 'results'} available`,
      );
    }
  }

  private allOptions(): readonly OptionItem<T>[] {
    return this.config.engine.search('').hits.map((h) => h.option);
  }
}
