import { html, nothing, render as litRender } from 'lit';
import type { TemplateResult } from 'lit';
import type { WarPivotGridReportFilter } from './pivot-filter-model.js';
import { memberText, sortNodes } from './pivot-filter-sort.js';
import type { WarPivotGridFilter } from './pivot-filter-sort.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridRecord } from './pivot-schema.js';

/** Executes openFilter for WarPivotGrid. */
export function openFilter(host: PivotGridHost, field: string): void {
  host.layoutController.openFilter(field);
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
  const records = host.engine?.getRecords() ?? [];
  const slicerView = (r: WarPivotGridReportFilter) => {
    const selected = new Set(m.getReportSelection(r.field).map(String));
    const others = (rec: WarPivotGridRecord) =>
      reports.every((o) => {
        if (o.field === r.field) return true;
        const sel = m.getReportSelection(o.field);
        return (
          !sel.length || sel.map(String).includes(memberText(rec[o.field]))
        );
      });
    const distinct = new Map<string, unknown>();
    for (const rec of records)
      distinct.set(memberText(rec[r.field]), rec[r.field]);
    const live = new Set(
      records.filter(others).map((rec) => memberText(rec[r.field])),
    );
    return [...distinct.entries()]
      .sort(([a], [b]) => a.localeCompare(b, host.sortLocale))
      .map(([k, v]) => ({
        key: k,
        value: v,
        selected: selected.has(k),
        noData: !live.has(k),
      }))
      .filter((x) => r.showItemsWithNoData !== false || !x.noData);
  };
  const toggleReport = (
    r: WarPivotGridReportFilter,
    value: unknown,
    on: boolean,
  ) => {
    const cur = [...m.getReportSelection(r.field)];
    const next =
      r.multiSelect === false
        ? on
          ? [value]
          : []
        : on
          ? [...cur, value]
          : cur.filter((x) => String(x) !== String(value));
    host.setReportFilter(r.field, next);
  };
  const reportTpl = (r: WarPivotGridReportFilter) => {
    const items = slicerView(r);
    return r.display === 'slicer'
      ? html`<div
          class="slicer"
          role="group"
          data-slicer=${r.field}
          aria-label=${r.field}
        >
          ${items.map(
            (x) =>
              html`<button
                type="button"
                data-member=${x.key}
                aria-pressed=${String(x.selected)}
                ?data-no-data=${x.noData}
                @click=${() => toggleReport(r, x.value, !x.selected)}
              >
                ${x.key}
              </button>`,
          )}
        </div>`
      : html`<label class="report-filter"
          >${r.field}
          <select
            data-report=${r.field}
            ?multiple=${r.multiSelect !== false}
            @change=${(e: Event) => {
              const sel = [...(e.target as HTMLSelectElement).selectedOptions]
                .map((o) => o.value)
                .filter((v) => v !== '');
              host.setReportFilter(r.field, sel);
            }}
          >
            <option value="" ?selected=${!items.some((x) => x.selected)}>
              All
            </option>
            ${items.map(
              (x) =>
                html`<option value=${x.key} ?selected=${x.selected}>
                  ${x.key}
                </option>`,
            )}
          </select></label
        >`;
  };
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
    ${
      summary
        ? html`<div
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
              ?disabled=${!m.clearable().length}
              @click=${() => host.clearAllFilters()}
            >
              Clear all
            </button>
          </div>`
        : nothing
    }
    ${
      m.notice
        ? html`<div class="filter-notice" role="status">${m.notice}</div>`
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
    }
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
