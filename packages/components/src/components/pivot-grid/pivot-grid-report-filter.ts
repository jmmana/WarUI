/** Report filters of the pivot grid: slicers and selects above the table. */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import type { WarPivotGridReportFilter } from './pivot-filter-model.js';
import { memberText } from './pivot-filter-sort.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridRecord } from './pivot-schema.js';

/** Lists the members of a report filter with selection and no-data state. */
function getReportMembers(host: PivotGridHost, r: WarPivotGridReportFilter) {
  const m = host.filterModel;
  const reports = host.reportFilters ?? [];
  const records = host.engine?.getRecords() ?? [];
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
}

/** Toggles one member of a report filter. */
function toggleReportMember(
  host: PivotGridHost,
  r: WarPivotGridReportFilter,
  value: unknown,
  on: boolean,
): void {
  const cur = [...host.filterModel.getReportSelection(r.field)];
  const next =
    r.multiSelect === false
      ? on
        ? [value]
        : []
      : on
        ? [...cur, value]
        : cur.filter((x) => String(x) !== String(value));
  host.setReportFilter(r.field, next);
}

/** Renders one report filter as a slicer or a select. */
export function renderReportFilter(host: PivotGridHost, r: WarPivotGridReportFilter): TemplateResult {
  const items = getReportMembers(host, r);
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
              @click=${() => toggleReportMember(host, r, x.value, !x.selected)}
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
}
