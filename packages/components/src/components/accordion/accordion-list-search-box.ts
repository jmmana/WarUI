import { WarAccordionFilter } from './accordion-list-filter.js';
import { html, nothing } from 'lit';

/** The search box, summary and empty result. */
export abstract class WarAccordionSearchBox extends WarAccordionFilter {
  protected renderSearch() {
    return html`${this.#renderSearchInput()}
    ${
      this.searchable || this.isSearching()
        ? html`<div
            lang=${this.resolveMessage('summary').locale}
            class="summary"
            part="summary"
            role="status"
            aria-live=${this.announceResults ? 'polite' : 'off'}
          >
            ${this.isSearching() ? this.getResultSummary() : ''}
          </div>`
        : nothing
    }
    ${this.#renderNoResults()}`;
  }
  #renderSearchInput() {
    if (!this.searchable) return nothing;
    const label =
      this.searchPlaceholder === 'Search'
        ? this.localizedMessages.search
        : this.searchPlaceholder;
    return html`<div class="search" part="search">
      <input
        type="search"
        part="search-input"
        .value=${this.searchQuery}
        lang=${this.resolveMessage('search').locale}
        placeholder=${label}
        aria-label=${label}
        @input=${this.handleSearchInput}
        @keydown=${this.handleSearchKey}
      />
      ${this.matchNavigation ? this.#renderMatchButtons() : nothing}
    </div>`;
  }
  #renderMatchButtons() {
    return html`<button
        type="button"
        part="previous-match"
        lang=${this.resolveMessage('previous').locale}
        aria-label=${this.localizedMessages.previous}
        ?disabled=${
          !this.marks.length ||
          (!this.wrapMatches && this.activeMatchIndex === 0)
        }
        @click=${() => this.prevMatch()}
      >
        ↑</button
      ><button
        type="button"
        part="next-match"
        lang=${this.resolveMessage('next').locale}
        aria-label=${this.localizedMessages.next}
        ?disabled=${
          !this.marks.length ||
          (!this.wrapMatches && this.activeMatchIndex >= this.marks.length - 1)
        }
        @click=${() => this.nextMatch()}
      >
        ↓
      </button>`;
  }
  #renderNoResults() {
    return this.isSearching() && this.count > 0 && this.visibleCount === 0
      ? html`<div class="no-results" part="no-results">
          <slot
            name="no-results"
            lang=${this.resolveMessage('noResults').locale}
            >${this.noResultsText === 'No results' ? this.localizedMessages.noResults : this.noResultsText}</slot
          >
          <button
            lang=${this.resolveMessage('clear').locale}
            type="button"
            @click=${() => this.clearSearch()}
          >
            ${this.localizedMessages.clear}
          </button>
        </div>`
      : nothing;
  }
}
