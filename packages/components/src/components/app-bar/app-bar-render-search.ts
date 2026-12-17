import { html, nothing } from 'lit';
import type { AppBarHost } from './app-bar-host.js';
import type { WarAppBar } from './war-app-bar.js';

/** Renders the collapsed expandable-search trigger button. */
function renderSearchTrigger(host: AppBarHost): unknown {
  return html`<button
      type="button"
      aria-label=${host.text('appBarOpenSearch')}
      @click=${() => (host.searching = true)}
    >
      <slot name="search-icon">⌕</slot>
    </button>`;
}

/** Handles ArrowUp, ArrowDown, and Enter key navigation in the search combobox. */
function handleSearchKeydown(host: AppBarHost, options: string[], e: KeyboardEvent): void {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            const total = options.length || 1;
            host.cursor =
              (host.cursor + (e.key === 'ArrowDown' ? 1 : -1) + total) %
              total;
          } else if (e.key === 'Enter') {
            e.preventDefault();
            host.submit(options[host.cursor] ?? host.searchValue);
            if (host.searchAction)
              (e.target as HTMLInputElement).form?.requestSubmit();
          }
}

/** Renders the search suggestions listbox when options are available. */
function renderSearchResults(host: AppBarHost, options: string[]): unknown {
  return (
        options.length
          ? html`<ul part="results" role="listbox" id="results">
              ${options.map(
                (option, index) =>
                  html`<li
                    role="option"
                    id=${`result-${index}`}
                    aria-selected=${String(index === host.cursor)}
                    @mousedown=${(e: Event) => e.preventDefault()}
                    @click=${() => host.submit(option)}
                  >
                    <bdi>${option}</bdi>
                  </li>`,
              )}
            </ul>`
          : nothing
      );
}

/** Executes renderSearch for WarAppBar. */
export function renderSearch(host: AppBarHost): unknown {
  if (!host.showSearch) return nothing;
  if (host.expandableSearch && !host.searching) return renderSearchTrigger(host);
  const options = host.searching ? host.options() : [];
  return html`<search>
    <form
      part="search"
      action=${host.searchAction || nothing}
      method="get"
      @submit=${(e: Event) => host.submit(host.searchValue, e)}
      @focusout=${(e: FocusEvent) => {
        const next = e.relatedTarget as Node | null;
        if (!host.expandableSearch && !host.renderRoot.contains(next))
          host.searching = false;
      }}
    >
      <input
        type="search"
        role="combobox"
        name=${host.searchName}
        enterkeyhint="search"
        autocomplete="off"
        aria-label=${host.text('appBarSearch')}
        aria-expanded=${String(options.length > 0)}
        aria-controls="results"
        aria-activedescendant=${
          host.cursor >= 0 ? `result-${host.cursor}` : nothing
        }
        placeholder=${host.text('appBarSearch')}
        .value=${host.searchValue}
        @focus=${() => (host.searching = true)}
        @input=${(e: Event) =>
          host.onSearch((e.target as HTMLInputElement).value)}
        @keydown=${(e: KeyboardEvent) => handleSearchKeydown(host, options, e)}
      />
      ${
        host.searchLoading
          ? html`<span role="status">${host.text('appBarLoading')}…</span>`
          : nothing
      }
      ${renderSearchResults(host, options)}
    </form>
  </search>`;
}
