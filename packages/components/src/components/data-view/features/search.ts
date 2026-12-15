/* eslint-disable */
// @ts-nocheck
import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { WarDataViewTemplateResult } from '../types.js';
import { dataViewFeatures as F } from '../features.js';

export function render(host: any): WarDataViewTemplateResult | typeof nothing {
  if (!host.searchable) return nothing;
  const fields = host.searchFieldList();
  const min = host.searchMinLength;
  const short =
    host.searchDraft.trim().length > 0 &&
    host.searchDraft.trim().length < min;
  const scope = fields?.find((f) => f.field === host.searchScope);
  return html`<div part="search" role="search">
    <input
      type="search"
      part="search-input"
      ?disabled=${host.mode === 'server' && host.serverCapabilities.search === false}
      title=${host.mode === 'server' && host.serverCapabilities.search === false ? 'The server does not support search' : ''}
      aria-label=${host.searchPlaceholder}
      placeholder=${host.searchPlaceholder}
      .value=${host.searchDraft}
      aria-describedby="search-hint search-scope-note"
      @input=${(event: Event) =>
        host.searchInput((event.target as HTMLInputElement).value)}
      @keydown=${(event: KeyboardEvent) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          clearTimeout(host.searchTimer);
          host.setSearch(host.searchDraft, 'user');
        } else if (event.key === 'Escape' && host.searchDraft) {
          event.preventDefault();
          host.setSearch('', 'user');
        }
      }}
    />
    ${
      host.searchDraft
        ? html`<button
            type="button"
            part="search-clear"
            aria-label="Clear search"
            @click=${() => host.setSearch('', 'user')}
          >
            ×
          </button>`
        : nothing
    }
    ${
      host.searchScopeSelector && fields?.length
        ? html`<select
            part="search-scope"
            aria-label="Search in"
            @change=${(event: Event) =>
              host.setSearchScope((event.target as HTMLSelectElement).value)}
          >
            <option value="" ?selected=${!scope}>All fields</option>
            ${fields.map(
              (f) =>
                html`<option value=${f.field} ?selected=${f === scope}>
                  ${f.label ?? f.field}
                </option>`,
            )}
          </select>`
        : nothing
    }
    <span id="search-scope-note" class="war-visually-hidden"
      >${scope ? `Searching ${scope.label ?? scope.field}` : 'Searching all fields'}</span
    >
    <span id="search-hint" part="search-hint" ?hidden=${!short}
      >${short ? `Type at least ${min} characters` : ''}</span
    >
    <span part="search-count" role="status" aria-live="polite"
      >${host.resultCount} ${host.resultCount === 1 ? 'item' : 'items'}</span
    >
  </div>`;
}
