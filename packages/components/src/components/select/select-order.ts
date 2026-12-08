import type { PropertyDeclarations } from 'lit';
import { SelectAvailability } from './select-availability.js';
import { CREATE } from './select-types.js';
import {
  read,
  str,
  type Item,
  type WarSelectAccessor,
} from './select-model.js';
import { has, without } from './select-multi.js';
import {
  rank,
  type WarSelectBoost,
  type WarSelectScorer,
  type WarSelectTieBreaker,
} from './select-rank.js';
import type { SearchSettings } from './select-search.js';

export type WarSelectComparator = (a: unknown, b: unknown) => number;

/** One entry of the sort switcher. */
export interface WarSelectSortChoice {
  id: string;
  label: string;
  sort?: 'none' | 'asc' | 'desc';
  sortBy?: WarSelectAccessor;
  comparator?: WarSelectComparator;
}

/** Where recent choices are kept. Nothing leaves the device. */
export interface WarSelectRecentStorage {
  get(): readonly unknown[] | undefined;
  set(values: readonly unknown[]): void;
}

export type WarSelectSection = 'selected' | 'pinned' | 'recent' | 'main';

/** Sorting, sections, pinning, recent choices and result ranking. */
export abstract class SelectOrder extends SelectAvailability {
  static override properties: PropertyDeclarations = {
    sortBy: { attribute: 'sort-by' },
    sortComparator: { attribute: false },
    sortNulls: { attribute: 'sort-nulls' },
    groupSort: { attribute: 'group-sort' },
    sortMode: { attribute: 'sort-mode' },
    disabledPosition: { attribute: 'disabled-position' },
    selectedFirst: { attribute: 'selected-first' },
    pinnedValues: { attribute: false },
    showPinnedInList: { type: Boolean, attribute: 'show-pinned-in-list' },
    allowPinning: { type: Boolean, attribute: 'allow-pinning' },
    maxPinned: { type: Number, attribute: 'max-pinned' },
    showRecent: { type: Boolean, attribute: 'show-recent' },
    recentLimit: { type: Number, attribute: 'recent-limit' },
    recentValues: { attribute: false },
    recentStorage: { attribute: false },
    recentStorageKey: { attribute: 'recent-storage-key' },
    recentClearable: { type: Boolean, attribute: 'recent-clearable' },
    sectionOrder: { attribute: false },
    repeatInSections: { type: Boolean, attribute: 'repeat-in-sections' },
    searchRanking: { attribute: 'search-ranking' },
    searchScorer: { attribute: false },
    searchMinScore: { type: Number, attribute: 'search-min-score' },
    searchTieBreaker: { attribute: 'search-tie-breaker' },
    searchBoost: { attribute: false },
    sortMenu: { attribute: false },
    activeSort: { attribute: 'active-sort' },
    reorderableValues: { type: Boolean, attribute: 'reorderable-values' },
    resetActiveOnReorder: {
      type: Boolean,
      attribute: 'reset-active-on-reorder',
    },
  };

  declare sortBy: WarSelectAccessor | undefined;
  declare sortComparator: WarSelectComparator | undefined;
  declare sortNulls: 'first' | 'last';
  declare groupSort:
    'source' | 'asc' | 'desc' | ((a: string, b: string) => number);
  /** `server` hands the sort to the loader and keeps its order. */
  declare sortMode: 'client' | 'server';
  declare disabledPosition: 'inline' | 'end';
  /** `open` takes a snapshot when the list opens; `live` follows changes. */
  declare selectedFirst: 'off' | 'open' | 'live';
  declare pinnedValues: readonly unknown[];
  declare showPinnedInList: boolean;
  declare allowPinning: boolean;
  declare maxPinned: number;
  declare showRecent: boolean;
  declare recentLimit: number;
  declare recentValues: readonly unknown[];
  declare recentStorage: 'memory' | 'local' | WarSelectRecentStorage;
  declare recentStorageKey: string;
  declare recentClearable: boolean;
  declare sectionOrder: readonly WarSelectSection[];
  declare repeatInSections: boolean;
  declare searchRanking: 'none' | 'relevance';
  declare searchScorer: WarSelectScorer | undefined;
  declare searchMinScore: number;
  declare searchTieBreaker: WarSelectTieBreaker;
  declare searchBoost: WarSelectBoost | undefined;
  declare sortMenu: readonly WarSelectSortChoice[];
  declare activeSort: string;
  declare resetActiveOnReorder: boolean;
  /** Chips can be dragged or moved with Alt and the arrow keys. */
  declare reorderableValues: boolean;

  protected snapshot: unknown[] = [];
  private cache: { key: unknown[]; items: Item[] } | undefined;
  private duration = 0;
  private runs = 0;

  /** Milliseconds spent in the last sort. */
  get sortDuration(): number {
    return this.duration;
  }

  /** How many times the options were actually sorted. */
  get sortRuns(): number {
    return this.runs;
  }

  abstract reload(): void;

  constructor() {
    super();
    Object.assign(this, {
      sortNulls: 'last',
      groupSort: 'source',
      sortMode: 'client',
      disabledPosition: 'inline',
      selectedFirst: 'off',
      pinnedValues: [],
      showPinnedInList: false,
      allowPinning: false,
      maxPinned: 0,
      showRecent: false,
      recentLimit: 5,
      recentValues: [],
      recentStorage: 'memory',
      recentStorageKey: 'war-select-recent',
      recentClearable: false,
      sectionOrder: ['selected', 'pinned', 'recent', 'main'],
      repeatInSections: false,
      searchRanking: 'none',
      searchMinScore: 0,
      searchTieBreaker: 'source',
      sortMenu: [],
      activeSort: '',
      resetActiveOnReorder: false,
      reorderableValues: false,
    });
  }

  private get choice(): WarSelectSortChoice | undefined {
    return this.sortMenu.find((entry) => entry.id === this.activeSort);
  }

  /** Orders options and groups; equal keys keep their source order. */
  protected sorted(source: readonly unknown[], items: Item[]): Item[] {
    const choice = this.choice;
    const direction = choice?.sort ?? this.sort;
    const by = choice ? choice.sortBy : this.sortBy;
    const compare = choice ? choice.comparator : this.sortComparator;
    const key = [
      source,
      direction,
      by,
      compare,
      this.groupSort,
      this.sortNulls,
      this.locale,
      this.collation,
      this.sortMode,
      this.optionLabel,
    ];
    if (this.cache?.key.every((part, i) => Object.is(part, key[i])))
      return this.cache.items;
    const active = direction !== 'none' || Boolean(by) || Boolean(compare);
    const grouped = this.groupSort !== 'source';
    if (this.sortMode === 'server' || (!active && !grouped)) return items;
    const started = performance.now();
    const collator = new Intl.Collator(this.locale, this.collation);
    const way = direction === 'desc' ? -1 : 1;
    const option = (a: Item, b: Item): number => {
      if (compare) return way * compare(a.option, b.option);
      const x = by ? read(a.option, by, 0) : a.label.trim();
      const y = by ? read(b.option, by, 0) : b.label.trim();
      const none = (v: unknown) => v === undefined || v === null || v === '';
      if (none(x) || none(y)) {
        const edge = this.sortNulls === 'last' ? 1 : -1;
        return none(x) && none(y) ? 0 : none(x) ? edge : -edge;
      }
      return (
        way *
        (typeof x === 'number' && typeof y === 'number'
          ? x - y
          : collator.compare(str(x), str(y)))
      );
    };
    const groups = [...new Set(items.map((item) => item.group))];
    if (typeof this.groupSort === 'function') groups.sort(this.groupSort);
    else if (grouped)
      groups.sort(
        (a, b) => (this.groupSort === 'desc' ? -1 : 1) * collator.compare(a, b),
      );
    else if (active && !compare && !by)
      groups.sort((a, b) => way * collator.compare(a, b));
    const result = groups.flatMap((group) => {
      const members = items.filter((item) => item.group === group);
      return active ? members.sort(option) : members;
    });
    this.duration = performance.now() - started;
    this.runs++;
    this.cache = { key, items: result };
    return result;
  }

  /** Ranks search results, or lays out the sections of the full list. */
  protected arrange(
    items: Item[],
    query: string,
    settings: SearchSettings,
  ): Item[] {
    if (query) {
      if (this.searchRanking !== 'relevance' && !this.searchScorer)
        return items;
      return rank(items, query, {
        search: settings,
        fields: this.searchFields,
        scorer: this.searchScorer,
        minScore: this.searchMinScore,
        tieBreaker: this.searchTieBreaker,
        boost: this.searchBoost,
        pinned: (value) => has(this.pinnedValues, value, this.equal),
        recent: (value) => has(this.recentValues, value, this.equal),
      });
    }
    let main = items;
    if (this.disabledPosition === 'end')
      main = [...main].sort((a, b) => Number(a.disabled) - Number(b.disabled));
    const pick = (values: readonly unknown[]) =>
      values.flatMap(
        (value) => main.find((item) => this.equal(item.value, value)) ?? [],
      );
    const sections: Record<Exclude<WarSelectSection, 'main'>, Item[]> = {
      selected:
        this.selectedFirst === 'off'
          ? []
          : pick(
              this.selectedFirst === 'live'
                ? this.context.selection
                : this.snapshot,
            ),
      pinned: pick(this.pinnedValues),
      recent: this.showRecent
        ? pick(this.recentValues).slice(0, this.recentLimit)
        : [],
    };
    if (!Object.values(sections).some((list) => list.length)) return main;
    const used: unknown[] = [];
    const parts = this.sectionOrder.map((name) => {
      if (name === 'main') return [name, []] as const;
      let list = sections[name];
      if (!this.repeatInSections) list = without_(list, used);
      used.push(...list.map((item) => item.value));
      return [name, list] as const;
    });
    function without_(list: Item[], taken: unknown[]) {
      return list.filter((item) => !taken.includes(item.value));
    }
    const hidden = this.showPinnedInList
      ? without(used, this.pinnedValues, this.equal)
      : used;
    return parts.flatMap(([name, list]) => {
      if (name === 'main')
        return main
          .filter(
            (item) =>
              this.repeatInSections || !has(hidden, item.value, this.equal),
          )
          .map((item) => ({
            ...item,
            group: item.group || this.text('allSection'),
          }));
      return list.map((item) => ({
        ...item,
        group: this.text(`${name}Section`),
        section: name,
      }));
    });
  }

  protected get storage(): WarSelectRecentStorage | undefined {
    const storage = this.recentStorage;
    if (typeof storage === 'object') return storage;
    if (storage !== 'local') return undefined;
    const key = this.recentStorageKey;
    return {
      get: () => {
        try {
          const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
          return Array.isArray(saved) ? (saved as unknown[]) : [];
        } catch {
          return [];
        }
      },
      set: (values) => {
        try {
          localStorage.setItem(key, JSON.stringify(values));
        } catch {
          // Storage can be full or blocked; the history stays in memory.
        }
      },
    };
  }

  private setRecent(values: unknown[]): void {
    this.recentValues = values;
    this.storage?.set(values);
    this.emit('recent-change', { values });
  }

  protected override remember(values: readonly unknown[]): void {
    if (!this.showRecent) return;
    const fresh = values.filter(
      (value) => value !== null && value !== undefined && value !== CREATE,
    );
    if (!fresh.length) return;
    this.setRecent(
      [...fresh, ...without([...this.recentValues], fresh, this.equal)].slice(
        0,
        this.recentLimit,
      ),
    );
  }

  /** Forgets one recent choice. */
  removeRecent(value: unknown): void {
    this.setRecent(without([...this.recentValues], [value], this.equal));
  }

  /** Forgets every recent choice. */
  clearRecent(): void {
    this.setRecent([]);
  }

  /** Pins or unpins an option; `maxPinned` limits the set. */
  togglePin(value: unknown): boolean {
    const pinned = [...this.pinnedValues];
    const had = has(pinned, value, this.equal);
    if (!had && this.maxPinned && pinned.length >= this.maxPinned) {
      this.say(this.text('pinLimit', this.maxPinned));
      return false;
    }
    this.pinnedValues = had
      ? without(pinned, [value], this.equal)
      : [...pinned, value];
    this.emit('pin-change', { values: this.pinnedValues });
    return true;
  }

  /** Chooses an entry of the sort menu. */
  setActiveSort(id: string): void {
    if (id === this.activeSort) return;
    this.activeSort = id;
    this.emit('sort-change', { id });
    if (this.sortMode === 'server') this.reload();
  }

  /** Sorts again after option objects were changed in place. */
  refreshSort(): void {
    this.cache = undefined;
    this.requestUpdate();
  }

  protected override arrangeValues(values: unknown[]): unknown[] {
    const order = this.tagOrder;
    if (order === 'selection') return values;
    const at = (value: unknown) =>
      this.items.findIndex((item) => this.equal(item.value, value));
    const option = (value: unknown) => this.itemOf(value)?.option ?? value;
    const label = (value: unknown) => this.itemOf(value)?.label ?? str(value);
    return [...values].sort((a, b) =>
      typeof order === 'function'
        ? order(option(a), option(b))
        : order === 'label'
          ? label(a).localeCompare(label(b), this.locale)
          : at(a) - at(b),
    );
  }

  /** Moves a chosen value to another position. */
  reorderValues(from: number, to: number): boolean {
    const values = this.arrangeValues(this.list);
    const target = Math.max(0, Math.min(values.length - 1, to));
    if (!this.multiple || this.locked || from === target) return false;
    const [value] = values.splice(from, 1);
    if (value === undefined) return false;
    values.splice(target, 0, value);
    // A manual order replaces any automatic one.
    this.tagOrder = 'selection';
    this.setList(values, 'reorder', 'programmatic');
    this.say(this.text('moved', this.itemOf(value)?.label ?? str(value)));
    this.emit('reorder', { value, from, to: target });
    return true;
  }

  /** The listed options in the order shown. */
  getOrderedOptions(): unknown[] {
    this.computeView();
    return this.view
      .filter((item) => item.value !== CREATE)
      .map((item) => item.option);
  }

  /** The headings of the list with their values. */
  getSections(): { label: string; values: unknown[] }[] {
    this.computeView();
    return [...new Set(this.view.map((item) => item.group))].map((label) => ({
      label,
      values: this.view
        .filter((item) => item.group === label)
        .map((item) => item.value),
    }));
  }
}
