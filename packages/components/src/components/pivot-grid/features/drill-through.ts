/** PIVO-A07-F04: drill-through panel and dialog. */
import { css, html, nothing, type TemplateResult } from 'lit';
import { formatCellText } from '../pivot-aggregators.js';
import type { WarPivotGrid } from '../war-pivot-grid.js';
import type { WarPivotGridRecord } from '../pivot-schema.js';
import type { WarPivotGridDrillState } from '../pivot-interact.js';

/** Renders the drill-through table for a drilled cell. */
export function render(
  host: WarPivotGrid,
  st: WarPivotGridDrillState,
  cols: {
    field: string;
    header: string;
    formatter?: (v: unknown, r: WarPivotGridRecord) => string;
  }[],
  rows: WarPivotGridRecord[],
  title: string,
  reload: () => void,
): TemplateResult | typeof nothing {
  const o = host.drillThroughOptions;
  if (!o) return nothing;
  const dialog = o.display === 'dialog';
  const measure = st.target.measure;
  const mf = host.values.find((v) => (v.id ?? v.field) === measure)?.field;
  const foot = mf
    ? rows.reduce((a, r) => a + (typeof r[mf] === 'number' ? r[mf] : 0), 0)
    : undefined;
  const trap = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      host.closeDrillThrough();
    } else if (dialog && e.key === 'Tab') {
      const box = e.currentTarget as HTMLElement;
      const els = box.querySelectorAll<HTMLElement>('button,input');
      const first = els[0];
      const last = els[els.length - 1];
      const act = (box.getRootNode() as ShadowRoot).activeElement;
      if (e.shiftKey && act === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && act === last) {
        e.preventDefault();
        first?.focus();
      }
    }
  };
  return html`<section
    class=${dialog ? 'drill drill-dialog' : 'drill drill-panel'}
    part="drill-through"
    role=${dialog ? 'dialog' : 'complementary'}
    aria-modal=${dialog ? 'true' : nothing}
    aria-labelledby="drill-title"
    data-size=${o.dialog?.size ?? 'md'}
    data-position=${o.panelPosition ?? 'bottom'}
    @keydown=${trap}
  >
    <h3 id="drill-title">${title}</h3>
    ${
      o.searchable
        ? html`<input
            type="search"
            data-field="search"
            aria-label="Search"
            .value=${st.search}
            @input=${(e: Event) => {
              st.search = (e.target as HTMLInputElement).value;
              if (o.serverSide) reload();
              else host.requestUpdate();
            }}
          />`
        : nothing
    }
    ${st.loading ? html`<p role="status" class="drill-status">Loading</p>` : nothing}
    ${st.error ? html`<p role="alert" class="error">${st.error}</p>` : nothing}
    <div class="drill-scroll">
      <table class="drill-table">
        <thead>
          <tr>
            ${cols.map(
              (c) =>
                html`<th
                  scope="col"
                  data-field=${c.field}
                  aria-sort=${st.sort?.field === c.field ? (st.sort.direction === 'asc' ? 'ascending' : 'descending') : nothing}
                >
                  <button
                    type="button"
                    @click=${() => {
                      st.sort = {
                        field: c.field,
                        direction:
                          st.sort?.field === c.field &&
                          st.sort.direction === 'asc'
                            ? 'desc'
                            : 'asc',
                      };
                      if (o.serverSide) reload();
                      else host.requestUpdate();
                    }}
                  >
                    ${c.header}
                  </button>
                </th>`,
            )}
          </tr>
        </thead>
        <tbody>
          ${rows.map(
            (r) =>
              html`<tr>
                ${cols.map((c) => html`<td>${c.formatter ? c.formatter(r[c.field], r) : formatCellText(r[c.field])}</td>`)}
              </tr>`,
          )}
        </tbody>
        ${
          foot !== undefined
            ? html`<tfoot>
                <tr>
                  <td colspan=${cols.length} data-footer>${mf}: ${foot}</td>
                </tr>
              </tfoot>`
            : nothing
        }
      </table>
    </div>
    <div class="actions">
      ${o.exportCsv ? html`<button type="button" data-action="export" @click=${() => host.exportDrillThroughCsv()}>Export CSV</button>` : nothing}
      <button
        type="button"
        data-action="close"
        @click=${() => host.closeDrillThrough()}
      >
        Close
      </button>
    </div>
  </section>`;
}

export const styles = css`
  .drill {
    margin-block-start: 0.5rem;
    padding: 0.5rem;
    border: 1px solid var(--_border);
    background: var(--_surface);
  }
  .drill-dialog {
    position: fixed;
    inset-block-start: 10%;
    inset-inline: 0;
    margin-inline: auto;
    inline-size: min(48rem, 94vw);
    max-block-size: 80vh;
    overflow: auto;
    z-index: 10;
  }
  .drill-scroll {
    max-block-size: 16rem;
    overflow: auto;
  }
`;
