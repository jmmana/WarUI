/** Headless controller, plugins, render props and composition helpers. */

export interface SelectHeadlessState<T> {
  selectedItem: T | undefined;
  isOpen: boolean;
  inputValue: string;
  highlightedIndex: number;
}


export type SelectChangeType =
  'select' | 'open' | 'close' | 'toggle' | 'input' | 'highlight' | 'clear';


export interface SelectProposedChange<T> {
  type: SelectChangeType;
  changes: Partial<SelectHeadlessState<T>>;
}


export interface SelectFilterResult {
  index: number;
  ranges: [number, number][];
}


export type SelectFilterStrategy = (
  label: string,
  query: string,
) => [number, number][] | null;


const fold = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();


export const selectFilterStrategies: Record<string, SelectFilterStrategy> = {
  contains(label, query) {
    const at = label.toLowerCase().indexOf(query.toLowerCase());
    return at < 0 ? null : [[at, at + query.length]];
  },
  startsWith: (label, query) =>
    label.toLowerCase().startsWith(query.toLowerCase())
      ? [[0, query.length]]
      : null,
  wordPrefix(label, query) {
    const re = new RegExp(
      `(^|\\s)(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`,
      'i',
    );
    const m = re.exec(label);
    return m
      ? [
          [
            m.index + (m[1]?.length ?? 0),
            m.index + (m[1]?.length ?? 0) + query.length,
          ],
        ]
      : null;
  },
  diacritic(label, query) {
    const at = fold(label).indexOf(fold(query));
    return at < 0 ? null : [[at, at + query.length]];
  },
};


export type SelectMiddleware<T> = (items: readonly T[]) => readonly T[];


export const selectPipeline =
  <T>(...middlewares: SelectMiddleware<T>[]): SelectMiddleware<T> =>
  (items) =>
    middlewares.reduce<readonly T[]>((acc, mw) => mw(acc), items);


export const selectDedupe =
  <T>(key: (item: T) => string): SelectMiddleware<T> =>
  (items) => {
    const seen = new Set<string>();
    return items.filter((item) => !seen.has(key(item)) && seen.add(key(item)));
  };

export const selectSortBy =
  <T>(key: (item: T) => string): SelectMiddleware<T> =>
  (items) =>
    [...items].sort((a, b) => key(a).localeCompare(key(b)));

export const selectLimit =
  <T>(n: number): SelectMiddleware<T> =>
  (items) =>
    items.slice(0, n);

export const selectPinFirst =
  <T>(isPinned: (item: T) => boolean): SelectMiddleware<T> =>
  (items) => [...items.filter(isPinned), ...items.filter((i) => !isPinned(i))];
