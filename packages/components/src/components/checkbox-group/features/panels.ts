import { html, nothing } from 'lit';
import { formatOptionValue } from '../checkbox-group-options.js';
import type { RenderContext } from '../checkbox-group-view.js';

/** Renders the select all checkbox and the search field. */
export function renderFilters(ctx: RenderContext) {
  const { host, options, hasOptions } = ctx;
  return html`
    ${(host.showSelectAll || host.keyboardAlternatives) && hasOptions ? html`<label part="select-all"><input type="checkbox" .checked=${host.selectionState === 'all'} .indeterminate=${host.selectionState === 'partial'} .disabled=${host.disabled || !host.flatten(options).some((option) => !host.isDisabled(option))} @change=${(event: Event) => ((event.currentTarget as HTMLInputElement).checked ? host.selectAll() : host.clear())} />${host.text('checkboxGroupSelectAll')}</label>` : nothing}
    ${
      host.filterable
        ? html`<label part="search-label"
            >${host.text('checkboxGroupSearch')}<input
              type="search"
              .value=${host.query}
              @input=${(event: Event) => {
                host.query = (event.currentTarget as HTMLInputElement).value;
              }}
          /></label>`
        : nothing
    }
  `;
}

/** Renders the selection summary and its chips. */
export function renderSummary(ctx: RenderContext) {
  const { host, allOptions } = ctx;
  if (!host.showSummary) return nothing;
  return html`<div part="summary" aria-live=${host.announce ? 'off' : 'polite'}>
    ${host.text('checkboxGroupSummary', { count: host.selectedCount, total: host.flatten(allOptions).length })}<span
      part="selected-chips"
      >${host.selectedValues.map((value) => {
        const option = host
          .flatten(allOptions)
          .find((item) => Object.is(item.value, value));
        return html`<span part="selected-chip"
          >${option?.label ?? formatOptionValue(value)}</span
        >`;
      })}</span
    >
  </div>`;
}

/** Renders the previous and next page buttons. */
export function renderPager(ctx: RenderContext) {
  const { host, flatOptions, size, pages, page } = ctx;
  if (!size || pages <= 1) return nothing;
  const show = (next: number) => {
    host.page = Math.max(0, next);
    host.requestUpdate();
  };
  return html`<div part="pager">
    <button type="button" part="previous-page" ?disabled=${page === 0} @click=${() => show(page - 1)}>${host.text('checkboxGroupPrevious')}</button><span role="status">${host.text('checkboxGroupRange', { start: page * size + 1, end: Math.min(flatOptions.length, (page + 1) * size), total: flatOptions.length })}</span><button type="button" part="next-page" ?disabled=${page >= pages - 1} @click=${() => show(page + 1)}>${host.text('checkboxGroupNext')}</button>
  </div>`;
}

/** Renders the development readout. */
export function renderDiagnostics(ctx: RenderContext) {
  const { host, flatOptions } = ctx;
  if (!host.diagnostics) return nothing;
  return html`<output part="diagnostics">renders: ${host.renderCount + 1} · previous: ${host.lastRenderMs.toFixed(1)} ms · options: ${flatOptions.length} · invalid: ${host.invalidOptionCount} · events: ${host.log.slice(-3).join(', ')}</output>`;
}
