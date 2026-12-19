import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { formatOptionValue } from './checkbox-group-options.js';
import type { CheckboxGroupHost } from './checkbox-group-host.js';
import type { WarCheckboxGroupOption } from './checkbox-group-types.js';

/** Values the checkbox group template parts share for one render. */
export interface RenderContext {
  host: CheckboxGroupHost;
  allOptions: WarCheckboxGroupOption[];
  options: WarCheckboxGroupOption[];
  flatOptions: WarCheckboxGroupOption[];
  renderedOptions: WarCheckboxGroupOption[];
  hasOptions: boolean;
  limit: number;
  remainingCount: number;
  size: number;
  pages: number;
  page: number;
}

/** Computes the options, paging and limits shared by one render. */
export function buildRenderContext(host: CheckboxGroupHost): RenderContext {
  const allOptions = host.mappedOptions();
  const hasOptions = allOptions.length > 0;
  const options = host.visibleOptions(allOptions);
  const flatOptions = host.flatten(options);
  const limit = host.effectiveMaxVisible;
  const remainingCount =
    limit && !host.expanded ? Math.max(0, flatOptions.length - limit) : 0;
  host.selectedSet = new Set(host.selectedValues);
  host.renderedTotal = flatOptions.length;
  const size =
    Number.isFinite(host.pageSize) && host.pageSize > 0
      ? Math.floor(host.pageSize)
      : 0;
  const pages = size ? Math.max(1, Math.ceil(flatOptions.length / size)) : 1;
  const page = Math.min(host.page, pages - 1);
  const renderedOptions = size
    ? flatOptions
        .slice(page * size, (page + 1) * size)
        .map((option) => ({ ...option, children: undefined }))
    : remainingCount
      ? flatOptions.slice(0, limit)
      : options;
  return {
    host,
    allOptions,
    options,
    flatOptions,
    renderedOptions,
    hasOptions,
    limit,
    remainingCount,
    size,
    pages,
    page,
  };
}

/** Renders the legend, header slot and caption. */
export function renderGroupHeader(ctx: RenderContext): TemplateResult {
  const { host } = ctx;
  return html`
    ${host.legend || host.label ? html`<legend part="legend"><slot name="legend">${host.legend || host.label}</slot></legend>` : nothing}
    <slot name="header"></slot>
    ${host.caption ? html`<p id=${`${host.id || 'checkbox-group'}-caption`} part="caption">${host.caption}</p>` : nothing}
  `;
}

/** Renders select all, search, loading, messages and actions. */
export function renderToolbar(ctx: RenderContext): TemplateResult {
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
    ${host.loading ? html`<div part="loading" role="status">${host.text('checkboxGroupLoading')}</div>` : nothing}
    ${host.limitError || !host.valid ? html`<div part="error" role="alert">${host.limitError ?? host.limitMessage()}</div>` : nothing}
    ${host.error ? html`<div id=${`${host.id || 'checkbox-group'}-error`} part="validation-error" role="alert">${host.error}</div>` : nothing}
    ${host.warning ? html`<div id=${`${host.id || 'checkbox-group'}-warning`} part="validation-warning" role="status">${host.warning}</div>` : nothing}
    ${host.success ? html`<div id=${`${host.id || 'checkbox-group'}-success`} part="validation-success" role="status">${host.success}</div>` : nothing}
    ${host.actions && host.selectedCount ? html`<div part="actions" role="toolbar" aria-label=${host.text('checkboxGroupActions')}><slot name="actions"></slot></div>` : nothing}
  `;
}

/** Renders the option list, its empty state and the markup slot. */
export function renderOptionList(ctx: RenderContext): TemplateResult {
  const { host, options, hasOptions, renderedOptions } = ctx;
  return html`
    <div
      part="options"
      data-orientation=${host.orientation}
      data-size=${host.size}
      data-indicator=${host.indicator}
      dir=${host.textDirection}
    >
      ${
        hasOptions
          ? options.length
            ? repeat(
                host.renderOptionTemplates(renderedOptions),
                (item) => item.key,
                (item) => item.template,
              )
            : html`<div part="empty">
                <slot name="empty">${host.text('checkboxGroupEmpty')}</slot>
              </div>`
          : html`<slot @slotchange=${() => host.readMarkupData()}
              >${host.text('checkboxGroupNoData')}</slot
            >`
      }
    </div>
  `;
}

/** Renders the show more or less button and the clear hidden button. */
export function renderMoreControls(ctx: RenderContext): TemplateResult {
  const { host, remainingCount, limit } = ctx;
  return html`
    ${
      remainingCount
        ? html`<button
            part="more"
            type="button"
            aria-expanded="false"
            @click=${() => {
              host.expanded = true;
              host.requestUpdate();
            }}
          >
            ${host.text('checkboxGroupShowMore', { count: remainingCount })}
          </button>`
        : host.expanded && limit
          ? html`<button
              part="more"
              type="button"
              aria-expanded="true"
              @click=${() => {
                host.expanded = false;
                host.requestUpdate();
              }}
            >
              ${host.text('checkboxGroupShowLess')}
            </button>`
          : nothing
    }
    ${host.hiddenSelectedCount ? html`<button part="clear-hidden" type="button" @click=${() => host.clearHiddenSelection()}>${host.text('checkboxGroupClearHidden', { count: host.hiddenSelectedCount })}</button>` : nothing}
  `;
}

/** Renders the selection summary and its chips. */
export function renderSummary(ctx: RenderContext): TemplateResult {
  const { host, allOptions } = ctx;
  return html`
    ${
      host.showSummary
        ? html`<div
            part="summary"
            aria-live=${host.announce ? 'off' : 'polite'}
          >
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
          </div>`
        : nothing
    }
  `;
}

/** Renders the text alternative, announcements, pager, failures and diagnostics. */
export function renderStatusAreas(ctx: RenderContext): TemplateResult {
  const { host, flatOptions, size, pages, page } = ctx;
  return html`
    ${host.textAlternative !== 'off' ? html`<p id=${`${host.id || 'checkbox-group'}-text-alternative`} part="${host.textAlternative === 'sr-only' ? 'visually-hidden' : 'text-alternative'}">${host.describe()}</p>` : nothing}
    ${host.changeSummary ? html`<output part="change-summary">${host.describeChanges()}</output>` : nothing}
    ${host.announce ? html`<div part="announcement" aria-live=${host.announceLevel} aria-atomic="true">${host.pendingAnnouncement}</div>` : nothing}
    ${size && pages > 1 ? html`<div part="pager"><button type="button" part="previous-page" ?disabled=${page === 0} @click=${() => host.showPage(page - 1)}>${host.text('checkboxGroupPrevious')}</button><span role="status">${host.text('checkboxGroupRange', { start: page * size + 1, end: Math.min(flatOptions.length, (page + 1) * size), total: flatOptions.length })}</span><button type="button" part="next-page" ?disabled=${page >= pages - 1} @click=${() => host.showPage(page + 1)}>${host.text('checkboxGroupNext')}</button></div>` : nothing}
    ${host.renderFailure ? html`<div part="render-error" role="alert">${host.text('checkboxGroupRenderError')}<button type="button" @click=${() => host.retry()}>${host.text('checkboxGroupRetry')}</button></div>` : nothing}
    ${host.invalidOptionCount ? html`<div part="invalid" role="status">${host.text('checkboxGroupInvalid', { count: host.invalidOptionCount })}</div>` : nothing}
    ${[...host.features].map(([name, state]) => (state === 'ready' ? nothing : html`<div part="feature" data-state=${state} role="status">${host.text(state === 'loading' ? 'checkboxGroupLoading' : 'checkboxGroupFeatureFailed', { name })}</div>`))}
    ${host.diagnostics ? html`<output part="diagnostics">renders: ${host.renderCount + 1} · previous: ${host.lastRenderMs.toFixed(1)} ms · options: ${flatOptions.length} · invalid: ${host.invalidOptionCount} · events: ${host.log.slice(-3).join(', ')}</output>` : nothing}
  `;
}
