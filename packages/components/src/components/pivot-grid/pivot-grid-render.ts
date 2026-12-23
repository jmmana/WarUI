import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import type { WarPivotGridChartAdapter } from './pivot-chart.js';
import { getCellKey } from './pivot-engine.js';
import type { PivotAxisNode, WarPivotGridResult } from './pivot-engine.js';
import type { PivotGridHost } from './pivot-grid-host.js';

interface FlatLine {
  kind: string;
  labels: string[];
  path: string[];
  cpath: string[];
}

/** Lists the leaf nodes of an axis tree. */
function getAxisLeaves(t: PivotAxisNode, fields: number): PivotAxisNode[] {
  if (!fields) return [t];
  const out: PivotAxisNode[] = [];
  const walk = (n: PivotAxisNode) => {
    if (!n.children.length) out.push(n);
    else n.children.forEach(walk);
  };
  walk(t);
  return out;
}

/** Returns the member labels along a node's path. */
function getPathLabels(root: PivotAxisNode, n: PivotAxisNode): string[] {
  const out: string[] = [];
  let node = root;
  for (const k of n.path) {
    node = node.children.find((c) => c.key === k) as PivotAxisNode;
    out.push(node.label);
  }
  return out;
}

/** Builds the flat lines: one per populated leaf pair, then optional totals. */
function createFlatLines(host: PivotGridHost, result: WarPivotGridResult): FlatLine[] {
  const rowLeaves = getAxisLeaves(result.rowTree, host.rows.length);
  const colLeaves = getAxisLeaves(result.colTree, host.columns.length);
  const lines: FlatLine[] = [];
  for (const r of rowLeaves)
    for (const c of colLeaves)
      if (getCellKey(r.path, c.path) in result.cells)
        lines.push({
          kind: 'leaf',
          labels: [
            ...getPathLabels(result.rowTree, r),
            ...getPathLabels(result.colTree, c),
          ],
          path: r.path,
          cpath: c.path,
        });
  if (host.flatIncludeTotals) {
    const walk = (n: PivotAxisNode) => {
      for (const c of n.children)
        if (c.children.length) {
          lines.push({
            kind: 'subtotal',
            labels: [`${c.label} Total`],
            path: c.path,
            cpath: [],
          });
          walk(c);
        }
    };
    walk(result.rowTree);
    lines.push({
      kind: 'grand',
      labels: [host.grandTotalLabel],
      path: [],
      cpath: [],
    });
  }
  return lines;
}

/** Renders one flat body row. */
function renderFlatRow(host: PivotGridHost, result: WarPivotGridResult, l: FlatLine, heads: string[], vals: readonly unknown[]): TemplateResult {
  return html`<tr role="row" data-flat=${l.kind}>
    ${heads.map((_h, i) =>
      l.kind === 'leaf' || i === 0
        ? html`<th role="rowheader" scope="row">
            ${l.labels[i] ?? ''}
          </th>`
        : html`<th role="rowheader" scope="row"></th>`,
    )}${vals.map((_v, vi) => {
      const v = result.cells[getCellKey(l.path, l.cpath)]?.[vi];
      return html`<td
        role="gridcell"
        part="cell"
        ?data-empty=${v === undefined || v === null}
      >
        ${host.fmt(v, vi)}
      </td>`;
    })}
  </tr>`;
}

/** Executes renderFlat for WarPivotGrid. */
export function renderFlat(host: PivotGridHost, result: WarPivotGridResult): TemplateResult {
  const lines = createFlatLines(host, result);
  const heads = [...host.rows, ...host.columns];
  const vals = result.values.length
    ? result.values
    : [{ caption: '', id: '' }];
  return html`<div class="scroller">
    <table
      role="grid"
      data-view="flat"
      aria-label=${host.label}
      aria-rowcount=${lines.length + 1}
    >
      <thead role="rowgroup">
        <tr role="row">
          ${heads.map(
            (h) =>
              html`<th role="columnheader" scope="col">
                ${host.fieldHeaderCaptions?.[h] ?? h}
              </th>`,
          )}${vals.map(
            (v) =>
              html`<th role="columnheader" scope="col">${v.caption}</th>`,
          )}
        </tr>
      </thead>
      <tbody role="rowgroup">
        ${lines.map((l) => renderFlatRow(host, result, l, heads, vals))}
      </tbody>
    </table>
  </div>`;
}

/** Executes renderPrecisionNotice for WarPivotGrid. */
export function renderPrecisionNotice(host: PivotGridHost): TemplateResult | typeof nothing {
  if (!host.precisionIds.size) return nothing;
  const cells = [...host.precisionIds.values()].reduce((a, n) => a + n, 0);
  return html`<div
    class="precision-notice"
    role="status"
    aria-live="polite"
    data-precision-warning
  >
    Precision warning: ${cells} ${cells === 1 ? 'cell' : 'cells'} in
    ${[...host.precisionIds.keys()].join(', ')} exceed the safe integer range.
    Use decimal numeric mode for exact totals.
  </div>`;
}

/** Creates a chart adapter bound to a chart element. */
export function createElementAdapter(el: Element | undefined): WarPivotGridChartAdapter {
  const t = el as unknown as { data?: unknown; type?: string } | undefined;
  return {
    supportedTypes: ['bar', 'column', 'line', 'area', 'pie', 'scatter'],
    create(data, type) {
      if (t) {
        t.type = type;
        t.data = data;
      }
    },
    update(data) {
      if (t) t.data = data;
    },
    setType(type) {
      if (t) t.type = type;
    },
    destroy() {
      /* the element stays */
    },
  };
}

/** Executes renderSummary for WarPivotGrid. */
export function renderSummary(host: PivotGridHost): TemplateResult | typeof nothing {
  if (!host.selection?.showSummary || !host.ranges.length) return nothing;
  return host.renderFeature('selectionSummary') as
    TemplateResult | typeof nothing;
}

/** Executes renderDialog for WarPivotGrid. */
export function renderDialog(host: PivotGridHost): TemplateResult | typeof nothing {
  if (!host.dialog) return nothing;
  const names = [...(host.engine?.aggregators ?? [])].filter(
    (name) =>
      !host.allowedAggregates || host.allowedAggregates.includes(name),
  );
  return host.renderFeature(
    'valueDialog',
    names.map((name) => ({
      name,
      label: host.engine?.aggregatorLabel(name) ?? name,
    })),
  ) as TemplateResult | typeof nothing;
}

/** Executes render for WarPivotGrid. */
export function render(host: PivotGridHost): TemplateResult {
  const lc = host.layoutController;
  const fl = host.fieldList;
  return html`${
      fl?.enabled
        ? html`<div class="toolbar" part="toolbar">
            <button
              type="button"
              data-action="open-field-list"
              aria-expanded=${String(lc.visible)}
              @click=${() => lc.setVisible(!lc.visible)}
            >
              ${lc.t('fieldList.open')}
            </button>
          </div>`
        : nothing
    }
    <div
      class="workspace"
      part="workspace"
      data-mode=${fl?.mode ?? 'docked'}
      data-position=${fl?.position ?? 'end'}
      data-panel=${lc.visible && fl?.enabled ? 'open' : 'closed'}
    >
      <div class="main">
        ${host.renderExportMenu()}${host.renderStateChrome()}${lc.renderGroupingBar()}${host.renderFilterChrome()}${host.renderPrecisionNotice()}${host.renderTable()}
      </div>
      ${lc.renderPanel()}
    </div>
    ${lc.renderOverlays()}${host.renderDialog()}${host.renderFeature('ruleEditor', host.ruleDraft, () => host.applyRuleDraft())}${host.renderFeature('legend', host.legendOpen)}${host.renderInteractionOverlays()}`;
}
