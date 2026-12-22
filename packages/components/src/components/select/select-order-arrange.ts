import { type Item, read, str, type WarSelectAccessor } from './select-model.js';
import type { SearchSettings } from './select-search.js';
import { rank } from './select-rank.js';
import { has, without } from './select-multi.js';
import type { WarSelectSortChoice, WarSelectSection, WarSelectComparator } from './select-order.js';
import { SelectOrderProperties } from './select-order-properties.js';


/** Sorting and arrangement of the options into sections. */
export abstract class SelectOrderArrange extends SelectOrderProperties {
  protected snapshot: unknown[] = [];

  protected cache: { key: unknown[]; items: Item[] } | undefined;

  protected duration = 0;

  protected runs = 0;


  /** Milliseconds spent in the last sort. */
  get sortDuration(): number {
    return this.duration;
  }


  /** How many times the options were actually sorted. */
  get sortRuns(): number {
    return this.runs;
  }


  abstract reload(): void;


  /** Choice. @exception default-path */
  protected get choice(): WarSelectSortChoice | undefined {
    return this.sortMenu.find((entry) => entry.id === this.activeSort);
  }


  /** Orders options and groups; equal keys keep their source order. @exception default-path */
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
    const result = this.computeGroupedItems(items, grouped, collator, active, compare, by, way, option);
    this.duration = performance.now() - started;
    this.runs++;
    this.cache = { key, items: result };
    return result;
  }


  /** Orders the groups and the options inside each group. */
  private computeGroupedItems(items: Item[], grouped: boolean, collator: Intl.Collator, active: boolean, compare: WarSelectComparator | undefined, by: WarSelectAccessor | undefined, way: number, option: (a: Item, b: Item) => number) {
    const groups = [...new Set(items.map((item) => item.group))];
    if (typeof this.groupSort === 'function') groups.sort(this.groupSort);
    else if (grouped)
      groups.sort(
        (a, b) => (this.groupSort === 'desc' ? -1 : 1) * collator.compare(a, b)
      );
    else if (active && !compare && !by)
      groups.sort((a, b) => way * collator.compare(a, b));
    const result = groups.flatMap((group) => {
      const members = items.filter((item) => item.group === group);
      return active ? members.sort(option) : members;
    });
    return result;
  }

  /** Ranks search results, or lays out the sections of the full list. @exception default-path */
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
    const { sections, main }: { sections: Record<"selected" | "pinned" | "recent", Item[]>; main: Item[]; } = this.createSectionLists(items);
    if (!Object.values(sections).some((list) => list.length)) return main;
    const { parts, hidden } = this.computeSectionParts(sections);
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

  /** Splits the list into the selected, pinned and recent sections. @exception default-path */
  private createSectionLists(items: Item[]) {
    let main = items;
    if (this.disabledPosition === 'end')
      main = [...main].sort((a, b) => Number(a.disabled) - Number(b.disabled));
    const pick = (values: readonly unknown[]) => values.flatMap(
      (value) => main.find((item) => this.equal(item.value, value)) ?? []
    );
    const sections: Record<Exclude<WarSelectSection, 'main'>, Item[]> = {
      selected: this.selectedFirst === 'off'
        ? []
        : pick(
          this.selectedFirst === 'live'
            ? this.context.selection
            : this.snapshot
        ),
      pinned: pick(this.pinnedValues),
      recent: this.showRecent
        ? pick(this.recentValues).slice(0, this.recentLimit)
        : [],
    };
    return { sections, main };
  }

  /** Computes the sections to show and the values hidden from the main list. */
  private computeSectionParts(sections: Record<"selected" | "pinned" | "recent", Item[]>) {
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
    return { parts, hidden };
  }
}
