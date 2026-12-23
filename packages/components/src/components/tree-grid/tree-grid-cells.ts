import type { RowCtx, CellParts } from './tree-grid-types.js';
import { html, type TemplateResult, nothing } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { TreeGridRow } from './tree-grid-row.js';

/** Cell templates, content and full width cells. */
export abstract class TreeGridCells extends TreeGridRow {
  /** Content of a cell before marks: aggregate, editor, template, renderer or text. */
  protected cellBase(
    rc: RowCtx,
    c: Pick<CellParts, 'leaf' | 'def' | 'value' | 'ctx' | 'st' | 'agg' | 'mg'>,
  ): unknown {
    const { node, rx, ui, viewRow } = rc;
    const { leaf, def, value, ctx, st, agg, mg } = c;
    if (mg?.role === 'cont') return '';
    if (agg) return rx.render(leaf.def, agg, node);
    if (st.editing !== undefined)
      return this.editUi.renderEditor(node, leaf.id, leaf.def);
    const editorKind =
      this.edit.mode === 'none' ? undefined : this.edit.editorOf(leaf.def);
    if (
      (leaf.def as { editable?: boolean }).editable === true &&
      editorKind === 'checkbox'
    )
      return this.editUi.renderCheckbox(node.id, leaf.id);
    if (this.edit.displayLocale(leaf.def))
      return this.edit.format(leaf.def, value);
    if (def.cellTemplate || def.cellRenderer)
      return rc.ph
        ? (this.cellRendererPlaceholder?.({
            column: leaf.def,
            row: viewRow,
          }) ?? html`<span class="ph" aria-hidden="true"></span>`)
        : this.intl.runTemplate(
            `${node.id}|${leaf.id}`,
            viewRow,
            [value, ctx.level, rc.open, rc.expandable],
            () =>
              def.cellTemplate
                ? def.cellTemplate(ctx)
                : html`${this.renderers.slot(def.cellRenderer!, ctx)}`,
            this.query.highlight(ui.cols.text(leaf.def, viewRow)),
          );
    if (def.type === 'boolean')
      return html`<span
        class="bool"
        role="img"
        aria-label=${this.getMessage(value ? 'yes' : 'no')}
        data-value=${String(!!value)}
        >${this.intl.icon(value ? 'check' : 'cross') ?? (value ? '✓' : '✗')}</span
      >`;
    return this.query.highlight(ui.cols.text(leaf.def, viewRow));
  }

  /** Renders one data cell of a row. */
  protected renderDataCell(
    rc: RowCtx,
    i: number,
    span: number,
  ): TemplateResult {
    const { node, leaves, rx, ui, sel } = rc;
    const c = this.cellParts(rc, i);
    const { leaf, def, agg, mg, st, rules, isTree, pin } = c;
    return html`<div
      class="cell ${isTree ? 'tree-cell' : ''} ${pin.cls} ${c.extra} ${
        def.wrapText ? 'wrap' : ''
      } ${agg ? rx.aggregateClasses(leaf.def) : ''} ${rules.cls} ${
        mg ? 'merged-' + mg.role : ''
      }"
      role=${(isTree && c.num) || leaf.id === this.a11y.rowHeaderField() ? 'rowheader' : 'gridcell'}
      part=${isTree ? 'cell tree-cell' : 'cell'}
      aria-colindex=${i + 1}
      aria-colspan=${span > 1 ? String(span) : nothing}
      aria-rowspan=${mg?.role === 'first' ? String(mg.n) : nothing}
      aria-description=${agg ? rx.describe(leaf.def, agg) : nothing}
      aria-busy=${agg?.stale ? 'true' : nothing}
      data-mismatch=${agg?.mismatch ? '' : nothing}
      data-aggregate=${agg ? agg.fn : nothing}
      aria-describedby=${rx.tipFor(node.id, leaf.id) ?? nothing}
      data-field=${leaf.id}
      dir=${isTree ? nothing : (this.intl.contentDir(def) ?? nothing)}
      data-align=${ui.cols.alignOf(leaf.def)}
      tabindex=${this.expansion.cellTabIndex(node.id, leaf.id)}
      aria-readonly=${st.readonly ?? nothing}
      aria-invalid=${agg?.error ? 'true' : (st.invalid ?? nothing)}
      data-editing=${st.editing ?? nothing}
      data-editable=${st.editable ?? nothing}
      data-dirty=${st.dirty ?? nothing}
      data-pending=${st.pending ?? nothing}
      data-batch-pending=${st.batch ?? nothing}
      title=${st.title ?? (agg && this.aggregateLabelMode === 'tooltip' ? rx.describe(leaf.def, agg) : nothing)}
      aria-selected=${sel.unit !== 'row' && sel.mode !== 'none' ? String(sel.cellSelected(node.id, leaf.id)) : nothing}
      style=${this.cellStyle(rc, c, i, span)}
    >
      ${
        isTree
          ? this.renderTreeCellBody(rc, c)
          : html`${c.content}${this.editUi.cellExtras(node.id, leaf.id)}${i === leaves.length - 1 ? this.editUi.renderRowActions(node.id) : nothing}`
      }
    </div>`;
  }

  /** Inline style of a data cell: grid column, pinning, rules and tokens. */
  protected cellStyle(
    rc: RowCtx,
    c: CellParts,
    i: number,
    span: number,
  ): ReturnType<typeof cssomStyle> {
    const { row, tokens } = rc;
    return cssomStyle({
      ...(span > 1
        ? { 'grid-column': `${i + 1} / span ${span}` }
        : this.colKeep
          ? { 'grid-column': String(i + 1) }
          : {}),
      ...c.pin.style,
      ...c.rules.style,
      ...(c.leaf.def as { tokens?: Record<string, string> }).tokens,
      ...tokens.row,
      ...(c.isTree
        ? { '--_level': String(this.intl.indentLevel(row.level - 1)) }
        : {}),
      ...(c.isTree && this.indentSize !== undefined
        ? { '--_indent': `${this.indentSize}px` }
        : {}),
    });
  }

  /** Content of the tree cell: handle, checkbox, toggle, label, badge and actions. */
  protected renderTreeCellBody(rc: RowCtx, c: CellParts): TemplateResult {
    const { row, node, s, rx, sel } = rc;
    const { leaf, def } = c;
    const badge = this.queryUi.badge(node.id, rc.open);
    return html`${this.intl.levelBadge(row.level - 1)}${this.dnd.renderHandle(node.id)}${this.checkboxFirst ? sel.checkbox(node.id, rc.label0) : nothing}${this.expansion.renderLead(row)}${this.expansion.renderToggle(
        node,
        rc.expandable,
        rc.open,
        s.loadState,
      )}${rx.renderToggle(node)}${
        c.num
          ? html`<span class="rownum" part="row-number">${c.num}</span>`
          : nothing
      }${
        rc.pinSide
          ? html`<span
              class="pin-mark"
              role="img"
              aria-label=${this.getMessage('pinned')}
              >⚲</span
            >`
          : nothing
      }<span class="label" dir=${this.intl.contentDir(def) ?? nothing}
        >${c.tpl ?? c.content}</span
      >${this.editUi.cellExtras(node.id, leaf.id)}${this.editUi.renderRowActions(node.id)}${
        badge
          ? html`<span class="count-badge" part="count-badge">${badge}</span>`
          : nothing
      }${sel.indicator(node.id, rc.open)}${this.checkboxFirst ? nothing : sel.checkbox(node.id, rc.label0)}`;
  }

  /** Renders the single cell that spans the full row width. */
  protected renderFullWidthCell(rc: RowCtx): TemplateResult {
    const { row, node, s, leaves, rx } = rc;
    const treeLeaf = leaves.find((l) => l.id === rc.treeId) ?? leaves[0]!;
    return html`<div
      class="cell tree-cell fw"
      role="gridcell"
      part="cell"
      data-field=${treeLeaf.id}
      aria-colindex="1"
      aria-colspan=${String(leaves.length)}
      tabindex=${this.expansion.cellTabIndex(node.id, treeLeaf.id)}
      style=${cssomStyle({
        'grid-column': '1 / -1',
        '--_level': String(row.level - 1),
        ...(this.indentSize !== undefined
          ? { '--_indent': `${this.indentSize}px` }
          : {}),
      })}
    >
      ${this.expansion.renderLead(row)}${this.expansion.renderToggle(
        node,
        rc.expandable,
        rc.open,
        s.loadState,
      )}<span class="label">${rx.fullWidthContent(row)}</span>
    </div>`;
  }
}
