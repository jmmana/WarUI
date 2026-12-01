import { isDevelopment } from './dev.js';
import { OptionModel } from './options.js';
import { SearchEngine } from './search-engine.js';

/** `substring`: the query may appear anywhere in the title. `prefix`: the title must start with it. */
export type CommandMatchStrategy = 'substring' | 'prefix';

/**
 * What to show for an empty query: nothing (`none`), the items in source order (`all`), or a
 * curated list of item ids, rendered in the given order.
 */
export type EmptyQueryResults = 'none' | 'all' | readonly string[];

export interface CommandItem {
  id: string;
  title: string;
}

/** Payload of `onResultsChange`. `totalMatches` is computed before `maxResults` truncation. */
export interface CommandResultsChange {
  query: string;
  /** Ordered ids of the rendered results. */
  ids: string[];
  totalMatches: number;
  rendered: number;
  /** Matches hidden by `maxResults`, for a "+N more" hint. */
  hidden: number;
}

export interface CommandFilterResult<T> extends CommandResultsChange {
  items: T[];
}

export interface CommandFilterOptions {
  /** Default `'substring'`. */
  matchStrategy?: CommandMatchStrategy;
  /** Default `false`: matching ignores case. */
  caseSensitive?: boolean;
  /** Default `'all'`. */
  emptyQueryResults?: EmptyQueryResults;
  /** Positive integer or `Infinity` (default). Invalid values log a warning and use the default. */
  maxResults?: number;
  /** Called exactly once per {@link filterCommands} call. */
  onResultsChange?: (change: CommandResultsChange) => void;
  /** Receives warnings. Default: `console.warn`. */
  onWarn?: (message: string) => void;
}

/** An unset or unknown strategy resolves to `substring`. */
export function resolveMatchStrategy(
  strategy?: CommandMatchStrategy,
): CommandMatchStrategy {
  return strategy === 'prefix' ? 'prefix' : 'substring';
}

function resolveMaxResults(
  value: number | undefined,
  warn: (message: string) => void,
): number {
  if (value === undefined) return Infinity;
  if (typeof value !== 'number' || Number.isNaN(value) || value < 1) {
    warn(
      `Invalid maxResults "${String(value)}": it must be a positive number. The default (no limit) was used.`,
    );
    return Infinity;
  }
  return Math.floor(value);
}

function emptyQueryItems<T extends CommandItem>(
  items: readonly T[],
  mode: EmptyQueryResults,
  warn: (message: string) => void,
): T[] {
  if (mode === 'none') return [];
  if (mode === 'all') return [...items];
  const byId = new Map<string, T>();
  for (const item of items) if (!byId.has(item.id)) byId.set(item.id, item);
  const seen = new Set<string>();
  const result: T[] = [];
  for (const id of mode) {
    const item = byId.get(id);
    if (!item) {
      if (isDevelopment()) {
        warn(`Unknown command id "${id}" in emptyQueryResults was skipped.`);
      }
      continue;
    }
    if (seen.has(id)) continue;
    seen.add(id);
    result.push(item);
  }
  return result;
}

/**
 * Filters command items for a query. Matching runs on the title with case folding. Results are
 * ranked first (exact, prefix, substring; ties keep the source order) and then truncated to
 * `maxResults`.
 *
 * Whitespace: for `substring` the query is trimmed. For `prefix` only leading whitespace is
 * trimmed; trailing whitespace is significant (`'git '` does not match `'github'`). A query that
 * is empty after trimming is an empty query and follows `emptyQueryResults`.
 */
export function filterCommands<T extends CommandItem>(
  items: readonly T[],
  query: string,
  options: CommandFilterOptions = {},
): CommandFilterResult<T> {
  const warn =
    options.onWarn ?? ((message: string) => console.warn(`[warui] ${message}`));
  const strategy = resolveMatchStrategy(options.matchStrategy);
  const limit = resolveMaxResults(options.maxResults, warn);
  const needle = strategy === 'prefix' ? query.trimStart() : query.trim();

  let matched: T[];
  if (needle === '') {
    matched = emptyQueryItems(items, options.emptyQueryResults ?? 'all', warn);
  } else {
    const warnConfig = options.onWarn ? { onWarn: options.onWarn } : {};
    const model = new OptionModel<T>(items, {
      textField: 'title',
      ...warnConfig,
    });
    const engine = new SearchEngine<T>(model, {
      strategy: 'substring',
      matchMode: strategy === 'prefix' ? 'startsWith' : 'contains',
      caseSensitive: options.caseSensitive === true,
      trim: false,
      collapseWhitespace: false,
      ...warnConfig,
    });
    matched = engine.search(needle).hits.map((hit) => hit.option.item);
  }

  const shown = matched.slice(0, limit);
  const change: CommandResultsChange = {
    query,
    ids: shown.map((item) => item.id),
    totalMatches: matched.length,
    rendered: shown.length,
    hidden: matched.length - shown.length,
  };
  options.onResultsChange?.(change);
  return { ...change, items: shown };
}

/** Text for the polite live region, for example `3 results` or `20 results, +5 more`. */
export function formatResultsAnnouncement(
  change: Pick<CommandResultsChange, 'rendered' | 'hidden'>,
): string {
  const base =
    change.rendered === 0
      ? 'No results'
      : change.rendered === 1
        ? '1 result'
        : `${change.rendered} results`;
  return change.hidden > 0 ? `${base}, +${change.hidden} more` : base;
}