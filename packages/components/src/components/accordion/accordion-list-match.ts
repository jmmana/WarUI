import { WarAccordionMounting } from './accordion-list-mounting.js';
import { accordionTemplate } from './accordion-messages.js';
import type * as Search from './features/search.js';
import type { AccordionSearchHost } from './features/search.js';

/** The search methods; matching itself is `features/search`. */
export abstract class WarAccordionMatch extends WarAccordionMounting {
  protected abstract applyFilter(): void;
  #timer?: ReturnType<typeof setTimeout>;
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
  protected getResultSummary(): string {
    const counts = {
      visible: this.visibleCount,
      total: this.count,
      matches: this.matchCount,
    };
    if (this.resultSummaryTemplate) return this.resultSummaryTemplate(counts);
    return accordionTemplate(this.localizedMessages.summary, counts);
  }
  /** Moves to the next highlighted occurrence; opens its item and scrolls to it. */
  nextMatch(): void {
    this.#updateActiveMatch(1);
  }
  prevMatch(): void {
    this.#updateActiveMatch(-1);
  }
  #updateActiveMatch(direction: 1 | -1): void {
    // Without the module there are no marks to move between.
    this.feature<typeof Search>('search')?.updateActiveMatch(
      this as unknown as AccordionSearchHost,
      direction,
    );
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
