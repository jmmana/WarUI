import type { TreeLeaf } from './tree-columns.js';
import { nothing, html, type TemplateResult } from 'lit';
import { type TreeRow, type TreeNode, nodeState } from './tree-model.js';
import { TreeGridHeader } from './tree-grid-header.js';

/** Summary and footer rows, the column chooser and range requests. */
export abstract class TreeGridFooter extends TreeGridHeader {
  protected renderSummary(
    where: 'top' | 'bottom',
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
  ): unknown {
    const list =
      (this.summaryPosition ?? 'bottom') === where
        ? (this.summaryRows ?? [])
        : [];
    if (!list.length) return nothing;
    const body = list.map(
      (sr, ri) =>
        html`<div
          class="foot sum"
          role="row"
          part="summary-row"
          data-summary=${sr.id}
          data-index=${ri}
        >
          ${leaves.map((l, i) =>
            i === 0
              ? this.footCell(leaves, widths, i, sr.label, sr.label)
              : this.footCell(
                  leaves,
                  widths,
                  i,
                  this.rowx.summaryContent(l.def, sr),
                ),
          )}
        </div>`,
    );
    return where === 'top'
      ? html`<div
          class="rg sumtop"
          role="rowgroup"
          aria-label=${this.getMessage('summary')}
        >
          ${body}
        </div>`
      : body;
  }

  /** Renders one footer row with a cell per leaf column. */
  protected renderFootRow(
    r: number,
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
    data: unknown[],
  ): TemplateResult {
    return html`<div class="foot" role="row" part="footer">
      ${leaves.map((l, i) =>
        this.footCell(leaves, widths, i, this.footContent(r, i, l, data)),
      )}
    </div>`;
  }

  /** Content of the footer cell for one leaf column and footer row. */
  protected footContent(
    r: number,
    i: number,
    l: TreeLeaf,
    data: unknown[],
  ): unknown {
    const rx = this.rowx;
    if (rx.hasFooterAggregate(l.def)) {
      const spec = rx.footerSpecs(l.def)[r];
      return spec === undefined ? '' : rx.footerContent(l.def, spec);
    }
    const cols = this.colsUi.cols;
    const values = (
      Array.isArray(l.def.aggregate) ? l.def.aggregate : [l.def.aggregate]
    ).map((_a, k) => cols.aggregateOf(l.def, data, k));
    const value = values[r];
    const content = l.def.footerTemplate
      ? l.def.footerTemplate({ column: l.def, values, rows: data })
      : value === undefined
        ? ''
        : cols.text({ ...l.def, valueGetter: () => value }, {});
    return i === 0 && r === 0 && this.footerLabel && content === ''
      ? this.footerLabel
      : content;
  }

  protected renderFooter(
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
    rows: TreeRow[],
  ): unknown {
    const bottom = this.renderSummary('bottom', leaves, widths);
    if (!this.showFooter && bottom === nothing) return nothing;
    const ui = this.colsUi;
    const rx = this.rowx;
    let foot: unknown = nothing;
    if (this.showFooter) {
      const data = ui.footerRows(rows);
      const count = Math.max(
        1,
        rx.footerRowCount(),
        ...leaves.map((l) =>
          Array.isArray(l.def.aggregate) ? l.def.aggregate.length : 1,
        ),
      );
      foot = Array.from({ length: count }, (_, r) =>
        this.renderFootRow(r, leaves, widths, data),
      );
    }
    return html`<div
      class="rg totals"
      role="rowgroup"
      aria-label=${this.getMessage('totals')}
      tabindex="-1"
      data-totals
    >
      ${foot}${bottom}
    </div>`;
  }

  protected renderChooser(): TemplateResult {
    const ui = this.colsUi;
    const opts = this.columnChooser ?? {};
    const items = ui.cols.chooserItems(ui.chooserQuery);
    return html`<div
      class="chooser"
      role="dialog"
      aria-label=${this.getMessage('columns')}
      data-position=${opts.position ?? 'right'}
    >
      ${
        opts.searchable
          ? html`<input
              type="search"
              class="chooser-search"
              aria-label=${this.getMessage('searchColumns')}
              .value=${ui.chooserQuery}
              @input=${(e: Event) => {
                ui.chooserQuery = (e.target as HTMLInputElement).value;
                this.requestUpdate();
              }}
            />`
          : nothing
      }
      <ul>
        ${items.map(
          (item) =>
            html`<li data-depth=${item.depth}>
              <label>
                <input
                  type="checkbox"
                  data-chooser=${item.id}
                  .checked=${item.state === 'all'}
                  .indeterminate=${item.state === 'some'}
                  @change=${(e: Event) => {
                    const ok = ui.cols.setVisible(
                      item.id,
                      (e.target as HTMLInputElement).checked,
                    );
                    if (!ok) this.requestUpdate();
                  }}
                />
                ${item.label}${item.byGroup ? ' (hidden by group)' : ''}
              </label>
            </li>`,
        )}
      </ul>
    </div>`;
  }

  protected rangeTimers = new Map<string, ReturnType<typeof setTimeout>>();

  protected requestRanges(shown: TreeRow[]): void {
    const o = this.model.opt;
    if (!o.loadChildrenRange) return;
    const want = new Map<TreeNode, [number, number]>();
    for (const r of shown)
      if (r.kind === 'placeholder') {
        const cur = want.get(r.node);
        const i = r.posinset - 1;
        want.set(
          r.node,
          cur ? [Math.min(cur[0], i), Math.max(cur[1], i)] : [i, i],
        );
      }
    for (const [node, [lo, hi]] of want) {
      const buffer = o.rangeBuffer ?? 10;
      const total = nodeState(node).rangeTotal ?? 0;
      const start = Math.max(0, lo - buffer);
      const end = Math.min(total, hi + 1 + buffer);
      const key = `${node.id}:${start}`;
      if (this.rangeTimers.has(key)) continue;
      this.rangeTimers.set(
        key,
        setTimeout(() => {
          const slots = nodeState(node).slots ?? [];
          let a = start;
          while (a < end && slots[a]) a++;
          let b = end;
          while (b > a && slots[b - 1]) b--;
          this.rangeTimers.delete(key);
          if (a >= b) return;
          void o.loadChildrenRange!(node, a, b).then((rows) =>
            this.model.acceptRange(node, a, rows),
          );
        }, o.rangeLoadDebounceMs ?? 100),
      );
    }
  }

  protected onScroll = (event: Event) => {
    const el = event.target as HTMLElement;
    this.bodyScroll = el.scrollTop;
    this.colsUi.onScrollX(el.scrollLeft);
    this.scale.onScroll(el.scrollTop);
    this.apiState.scrolled();
    this.requestUpdate();
  };
}
