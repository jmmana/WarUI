import { WarAccordionMatch } from './accordion-list-match.js';
import { unwrap } from './accordion-unwrap.js';
import { loadFeature } from '../../base/features.js';
import type * as Search from './features/search.js';
import type { AccordionSearchHost } from './features/search.js';
import { WarAccordionItem } from './war-accordion-item.js';

/** Applies the search and the filter. */
export abstract class WarAccordionFilter extends WarAccordionMatch {
  /** How many of these items each section holds. */
  protected getSectionCounts(
    items: WarAccordionItem[],
  ): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const id of new Set(this.sectionOf.values())) counts[id] = 0;
    for (const item of items) {
      const id = this.sectionOf.get(item.value);
      if (id !== undefined) counts[id] = (counts[id] ?? 0) + 1;
    }
    return counts;
  }
  #hasBeenActive = false;
  #lastIds = '';
  protected override applyFilter(): void {
    const items = this.getItems();
    const active = this.isSearching();
    const signature = this.#getFilterSignature(items);
    if (signature === this.signature && !this.force) return;
    const search = this.feature<typeof Search>('search');
    if (!search && (active || this.filterPredicate)) {
      // Nothing is written yet, so the pass runs when the module arrives.
      this.visibleCount = items.length;
      void loadFeature(this, 'search');
      return;
    }
    this.signature = signature;
    const source = this.force ?? 'query';
    this.force = undefined;

    unwrap(this.marks);
    this.marks = [];
    if (active && !this.#hasBeenActive) {
      this.snapshot = this.getExpanded();
      this.touched.clear();
    }
    const visible = this.#applyVisibility(items, active, search);
    if (
      active &&
      !this.keepHiddenSelection &&
      this.selectedIds.some((id) => !visible.some((item) => item.value === id))
    )
      this.setSelectionIds(
        this.selectedIds.filter((id) =>
          visible.some((item) => item.value === id),
        ),
      );
    if (this.isGrouped()) this.#applySectionCounts(visible, active);
    if (active && this.autoExpandMatches !== 'none') this.#openMatches(visible);
    if (!active && this.#hasBeenActive) this.#applyRestoreExpanded(items);
    this.#hasBeenActive = active;

    const total = items.length;
    this.announcement =
      this.announceResults && active ? this.getResultSummary() : '';
    search?.applyActiveMatch(this as unknown as AccordionSearchHost, false);
    const ids = visible.map((item) => item.value);
    const key = ids.join('\u0000');
    if (key !== this.#lastIds || source === 'predicate') {
      this.#lastIds = key;
      this.emit('filter-change', { ids, total, source });
    }
  }
  /** Everything that changes the result of the filter. */
  #getFilterSignature(items: WarAccordionItem[]): string {
    return JSON.stringify([
      this.searchQuery,
      this.searchScope,
      this.searchContentSelector,
      this.highlightMatches,
      this.highlightClass,
      this.highlightTag,
      this.caseSensitive,
      this.ignoreDiacritics,
      this.wholeWord,
      this.matchMode,
      this.minSearchLength,
      this.locale,
      this.autoExpandMatches,
      this.maxAutoExpanded,
      this.filterCombine,
      !!this.filterPredicate,
      !!this.searchTextExtractor,
      this.announceResults,
      items.map((item) => item.value),
    ]);
  }
  /** Hides what does not match, highlights the rest and counts. */
  #applyVisibility(
    items: WarAccordionItem[],
    active: boolean,
    search: typeof Search | undefined,
  ): WarAccordionItem[] {
    const host = this as unknown as AccordionSearchHost;
    let matches = 0;
    const visible: WarAccordionItem[] = [];
    const terms =
      search && active
        ? search.queryTerms(this.searchQuery, search.getMatchOptions(host))
        : [];
    for (const item of items) {
      const show = search?.isItemVisible(host, item) ?? true;
      item.hidden = !show;
      if (!show) continue;
      visible.push(item);
      if (search && active) matches += search.applyHighlights(host, item, terms);
    }
    this.visibleCount = visible.length;
    this.matchCount = matches;
    return visible;
  }
  /** Section counts of the matches; opens the sections that have some. */
  #applySectionCounts(visible: WarAccordionItem[], active: boolean): void {
    const counts = this.getSectionCounts(visible);
    this.sectionCounts = counts;
    if (
      active &&
      this.autoExpandSections &&
      !this.restoreSectionsOnClear &&
      this.sectionCollapsible
    )
      this.collapsedSections = this.collapsedSections.filter(
        (id) => !(counts[id]! > 0),
      );
  }
  /** Opens matching items up to the limit. */
  #openMatches(visible: WarAccordionItem[]): void {
    const limit = this.maxAutoExpanded > 0 ? this.maxAutoExpanded : Infinity;
    const wanted = visible.filter(
      (item) =>
        this.autoExpandMatches === 'all' ||
        this.feature<typeof Search>('search')?.isItemMatch(
          this as unknown as AccordionSearchHost,
          item,
          ['content'],
        ),
    );
    for (const item of wanted.slice(0, limit))
      this.handleRequest(item, true, 'search');
  }
  /** Puts the open items back when the search ends. */
  #applyRestoreExpanded(items: WarAccordionItem[]): void {
    if (this.restoreExpandedOnClear && this.snapshot && !this.expanded) {
      const before = this.snapshot;
      this.applyExpanded(
        items
          .filter((item) =>
            this.touched.has(item.value)
              ? item.expanded
              : before.includes(item.value),
          )
          .map((item) => item.value),
        'search',
      );
    }
    this.snapshot = undefined;
    this.touched.clear();
  }
}
