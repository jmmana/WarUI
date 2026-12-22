import { WarAccordionMounting } from './accordion-list-mounting.js';
import { accordionTemplate } from './accordion-messages.js';
import {
  findRanges,
  textMatches,
  textNodes,
  wrapRanges,
  type WarAccordionMatchOptions,
} from './accordion-search.js';
import { WarAccordionItem } from './war-accordion-item.js';
import type { WarAccordionData } from './accordion-list-types.js';
import { formatScalar } from './accordion-list-text.js';

/** Text matching and highlighting. */
export abstract class WarAccordionMatch extends WarAccordionMounting {
  protected abstract applyFilter(): void;
  #timer?: ReturnType<typeof setTimeout>;
  protected get matchOptions(): WarAccordionMatchOptions {
    return {
      caseSensitive: this.caseSensitive,
      ignoreDiacritics: this.ignoreDiacritics,
      wholeWord: this.wholeWord,
      matchMode: this.matchMode,
      locale: this.locale || undefined,
    };
  }
  /** Sets the query at once, without the typing debounce. */
  setSearchQuery(query: string): void {
    clearTimeout(this.#timer);
    this.searchQuery = query;
  }
  /** Empties the query, shows every item again and focuses the field. */
  clearSearch(): void {
    this.setSearchQuery('');
    const input = this.renderRoot?.querySelector('input');
    if (input) {
      input.value = '';
      input.focus();
    }
  }
  /** Runs the filter again, for example after the data behind a predicate changed. */
  refreshFilter(): void {
    this.force = 'predicate';
    this.signature = '';
    this.applyFilter();
  }
  #getSearchRoots(
    item: WarAccordionItem,
    scope: 'header' | 'content',
  ): Element[] {
    const slots =
      scope === 'header' ? ['header', 'title', 'subtitle'] : ['panel'];
    const roots = [...item.children].filter((child) =>
      slots.includes(child.slot),
    );
    if (scope === 'content' && this.searchContentSelector)
      return roots.flatMap((root) => [
        ...(root.matches(this.searchContentSelector) ? [root] : []),
        ...root.querySelectorAll(this.searchContentSelector),
      ]);
    return roots;
  }
  #getSearchText(item: WarAccordionItem, scope: 'header' | 'content'): string {
    if (this.searchTextExtractor) return this.searchTextExtractor(item, scope);
    const own = scope === 'header' ? item.header : item.content;
    return [
      own,
      ...this.#getSearchRoots(item, scope).map((root) => root.textContent),
    ]
      .filter(Boolean)
      .join(' ');
  }
  #getSearchScopes(): Array<'header' | 'content'> {
    return this.searchScope === 'both'
      ? ['header', 'content']
      : [this.searchScope === 'content' ? 'content' : 'header'];
  }
  protected isItemMatch(
    item: WarAccordionItem,
    scopes = this.#getSearchScopes(),
  ): boolean {
    const text = scopes
      .map((scope) => this.#getSearchText(item, scope))
      .join(' ');
    return textMatches(text, this.searchQuery, this.matchOptions);
  }
  #getItemData(item: WarAccordionItem): WarAccordionData {
    const entry = (this.items ?? []).find(
      (candidate) => formatScalar(candidate?.value) === item.value,
    );
    return entry ?? { ...item.dataset };
  }
  protected isItemVisible(item: WarAccordionItem): boolean {
    const byText = this.isSearching();
    const byPredicate = !!this.filterPredicate;
    let isTextOk = true;
    let isPredicateOk = true;
    if (byText) isTextOk = this.isItemMatch(item);
    if (byPredicate) {
      try {
        isPredicateOk = this.filterPredicate!(
          item,
          this.#getItemData(item),
          this.searchQuery,
        );
      } catch (error) {
        console.error('war-accordion-list: filterPredicate threw', error);
        isPredicateOk = true;
      }
    }
    if (byText && byPredicate)
      return this.filterCombine === 'or'
        ? isTextOk || isPredicateOk
        : isTextOk && isPredicateOk;
    return byText ? isTextOk : byPredicate ? isPredicateOk : true;
  }
  protected applyHighlights(item: WarAccordionItem, terms: string[]): number {
    const options = this.matchOptions;
    let count = 0;
    for (const scope of this.#getSearchScopes()) {
      const own = scope === 'header' ? item.header : item.content;
      if (own) count += findRanges(own, terms, options).length;
      for (const root of this.#getSearchRoots(item, scope))
        for (const node of textNodes(root)) {
          const ranges = findRanges(node.data, terms, options);
          if (ranges.length === 0) continue;
          count += ranges.length;
          if (!this.highlightMatches) continue;
          const doc = this.ownerDocument;
          this.marks.push(
            ...wrapRanges(node, ranges, () => {
              const mark = doc.createElement(this.highlightTag || 'mark');
              if (this.highlightClass) mark.className = this.highlightClass;
              return mark;
            }),
          );
        }
    }
    return count;
  }
  protected getResultSummary(): string {
    const counts = {
      visible: this.visibleCount,
      total: this.count,
      matches: this.matchCount,
    };
    if (this.resultSummaryTemplate) return this.resultSummaryTemplate(counts);
    return accordionTemplate(this.localizedMessages.summary, counts);
  }
  /** Highlights live in the light DOM, so their styles join the root node. */
  #applyHighlightStyles(): void {
    const root = this.getRootNode();
    if (!(root instanceof Document || root instanceof ShadowRoot)) return;
    if (
      typeof CSSStyleSheet === 'undefined' ||
      !('replaceSync' in CSSStyleSheet.prototype)
    )
      return;
    const sheet = new CSSStyleSheet();
    const active = `.${CSS.escape(this.activeHighlightClass)}`;
    sheet.replaceSync(
      `${active}{outline:2px solid var(--war-color-focus-ring);outline-offset:1px}`,
    );
    if (
      !root.adoptedStyleSheets.some(
        (existing) =>
          existing.cssRules[0]?.cssText === sheet.cssRules[0]?.cssText,
      )
    )
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  }
  protected applyActiveMatch(scroll: boolean): void {
    if (this.matchNavigation) this.#applyHighlightStyles();
    const marks = this.marks;
    for (const mark of marks) mark.classList.remove(this.activeHighlightClass);
    const mark = this.matchNavigation
      ? marks[this.activeMatchIndex]
      : undefined;
    if (!mark) return;
    mark.classList.add(this.activeHighlightClass);
    if (!scroll) return;
    const item = mark.closest<WarAccordionItem>('war-accordion-item');
    if (item) {
      this.handleRequest(item, true, 'search');
      void item.updateComplete.then(() =>
        mark.scrollIntoView({ block: 'center' }),
      );
    }
    this.emit('active-match-change', {
      index: this.activeMatchIndex,
      total: marks.length,
      value: item?.value ?? '',
    });
  }
  /** Moves to the next highlighted occurrence; opens its item and scrolls to it. */
  nextMatch(): void {
    this.#updateActiveMatch(1);
  }
  prevMatch(): void {
    this.#updateActiveMatch(-1);
  }
  #updateActiveMatch(direction: 1 | -1): void {
    const total = this.marks.length;
    if (total === 0) return;
    let index = this.activeMatchIndex + direction;
    if (index < 0 || index >= total) {
      if (!this.wrapMatches) return;
      index = (index + total) % total;
    }
    this.activeMatchIndex = index;
    this.applyActiveMatch(true);
  }
  protected handleSearchInput = (event: Event): void => {
    const value = (event.target as HTMLInputElement).value;
    clearTimeout(this.#timer);
    if (this.searchDebounce > 0)
      this.#timer = setTimeout(() => {
        this.searchQuery = value;
      }, this.searchDebounce);
    else this.searchQuery = value;
  };
  protected handleSearchKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter' || !this.matchNavigation) return;
    event.preventDefault();
    this.#updateActiveMatch(event.shiftKey ? -1 : 1);
  };
}
