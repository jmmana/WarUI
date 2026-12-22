import { html, nothing, render as litRender } from 'lit';
import type { TemplateResult } from 'lit';
import type { WarPivotGridReportFilter } from './pivot-filter-model.js';
import { renderReportFilter } from './pivot-grid-report-filter.js';
import { sortNodes } from './pivot-filter-sort.js';
import type { WarPivotGridFilter } from './pivot-filter-sort.js';
import type { PivotGridHost } from './pivot-grid-host.js';

/** Executes openFilter for WarPivotGrid. */
export function openFilter(host: PivotGridHost, field: string): void {
  host.layoutController.openFilter(field);
}

/** Renders the active-filter summary bar with removable tokens. */
function renderFilterSummary(host: PivotGridHost, active: readonly string[]): TemplateResult {
  return html`<div
    class="filter-summary"
    role="region"
    aria-label="Active filters"
  >
    ${active.map(
      (f) =>
        html`<span class="token" data-token=${f}
          >${host.filterModel.describe(f)}<button
            type="button"
            data-action="remove-token"
            aria-label=${`Remove filter on ${f}`}
            @click=${() => {
              if (host.clearFilter(f))
                host.emit('filter-token-remove', { field: f });
            }}
          >
            ×
          </button></span
        >`,
    )}<button
      type="button"
      data-action="clear-all"
      ?disabled=${!host.filterModel.clearable().length}
      @click=${() => host.clearAllFilters()}
    >
      Clear all
    </button>
  </div>`;
}

/** Renders the filter notice, loading bar and request error. */
function renderFilterStatus(host: PivotGridHost): TemplateResult {
  const notice = host.filterModel.notice;
  return html`${
      notice
        ? html`<div class="filter-notice" role="status">${notice}</div>`
        : nothing
    }
    ${
      host.loading && host.serverMode()
        ? html`<div
            class="progress"
            role="progressbar"
            aria-label="Loading"
            aria-busy="true"
          ></div>`
        : nothing
    }
    ${
      host.requestError
        ? html`<div class="request-error" role="alert">
            ${host.requestError}<button
              type="button"
              data-action="retry"
              @click=${() => host.retryRequest()}
            >
              Retry
            </button>
          </div>`
        : nothing
    }`;
}

/** Executes renderFilterChrome for WarPivotGrid. */
export function renderFilterChrome(host: PivotGridHost): TemplateResult | typeof nothing {
  const m = host.filterModel;
  const active = m.activeFields();
  const reports = host.reportFilters ?? [];
  const indicator = host.filterIndicator?.enabled;
  const summary = host.filterSummaryBar?.enabled;
  if (
    !active.length &&
    !reports.length &&
    !host.loading &&
    !host.requestError &&
    !m.notice &&
    !summary
  )
    return nothing;
  const reportTpl = (r: WarPivotGridReportFilter) => renderReportFilter(host, r);
  const slicers = reports.filter((r) => r.display === 'slicer');
  if (host.slicerContainer && slicers.length)
    litRender(html`${slicers.map(reportTpl)}`, host.slicerContainer);
  const inline = reports.filter(
    (r) => !(host.slicerContainer && r.display === 'slicer'),
  );
  return html`<div class="filter-chrome" part="filter-chrome">
    ${inline.length ? html`<div class="report-filters">${inline.map(reportTpl)}</div>` : nothing}
    ${
      indicator
        ? html`<div class="filter-indicators">
            ${active.map(
              (f) =>
                html`<span class="indicator" data-filter-indicator=${f}
                  ><span aria-hidden="true">▼</span
                  ><span class="visually-hidden"
                    >Filter active on ${f}</span
                  ></span
                >`,
            )}
          </div>`
        : nothing
    }
    ${summary ? renderFilterSummary(host, active) : nothing}
    ${renderFilterStatus(host)}
  </div>`;
}

/** Executes fieldMembers for WarPivotGrid. */
export function handleFieldMembers(host: PivotGridHost, field: string) {
  const remote = host.remoteMembers.get(field);
  if (host.serverMode() && host.dataSource?.fetchMembers) {
    if (!remote) host.fetchPopupMembers(field, '');
    return remote ?? [];
  }
  const members = host.engine?.getFieldMembers(field) ?? [];
  const cfg = host.filterModel.getSort(field);
  if (!cfg || cfg.mode === 'value') return members;
  const byKey = new Map(members.map((m) => [m.key, m]));
  const nodes = members.map((m) => ({
    key: m.key,
    label: m.label,
    path: [m.key],
    depth: 1,
    level: field,
    children: [],
  }));
  const sorted = sortNodes(nodes, cfg, {
    locale: host.sortLocale,
    measure: () => undefined,
    firstIndex: (n) => host.firstIndexer()(field, n.key, n.label),
    onError: () => undefined,
    warn: () => undefined,
  });
  return sorted.map((n) => byKey.get(n.key) as (typeof members)[number]);
}

/** Executes fetchPopupMembers for WarPivotGrid. */
export function handleFetchPopupMembers(host: PivotGridHost, field: string, search: string): void {
  const source = host.dataSource;
  if (!host.serverMode() || !source?.fetchMembers) return;
  void source
    .fetchMembers({
      fieldId: field,
      search,
      offset: 0,
      limit: 200,
      contextFilters: host.filterModel.filterState(),
    })
    .then((list) => {
      host.remoteMembers.set(field, [...list]);
      host.requestUpdate();
    })
    .catch((error: unknown) =>
      host.emit('request-error', { error: String(error) }),
    );
}

/** Executes applyMemberFilter for WarPivotGrid. */
export function applyMemberFilter(host: PivotGridHost, field: string, filter: { type: 'include' | 'exclude'; values: unknown[] } | undefined,): boolean {
  if (!filter)
    return host.filterModel.hasFilter(field)
      ? host.filterModel.clearFilter(field)
      : true;
  return host.filterModel.applyFilter(
    field,
    filter.type === 'include'
      ? { type: 'members', include: filter.values }
      : { type: 'members', exclude: filter.values },
  );
}

/** Executes applyLabelFilter for WarPivotGrid. */
export function applyLabelFilter(host: PivotGridHost, field: string, filter: unknown): boolean {
  return host.filterModel.applyFilter(field, filter as WarPivotGridFilter);
}

/** Executes refilter for WarPivotGrid. */
export function handleRefilter(host: PivotGridHost): void {
  void host.recompute();
  host.requestUpdate();
}

/** Executes openFieldFilter for WarPivotGrid. */
export function openFieldFilter(host: PivotGridHost, field: string): void {
  host.layoutController.openFilter(field);
}

/** Executes clearFieldFilter for WarPivotGrid. */
export function handleClearFieldFilter(host: PivotGridHost, field: string): void {
  host.layoutController.clearFieldFilter(field);
}
