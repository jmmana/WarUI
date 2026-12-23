import { type TreeRow, nodeState } from './tree-model.js';
import type { TreeLeaf } from './tree-columns.js';
import type { RowRegion, RowCtx, CellParts } from './tree-grid-types.js';
import { type TemplateResult, html, nothing } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { TreeGridFooter } from './tree-grid-footer.js';

/** Row element, row context and per cell values. */
export abstract class TreeGridRow extends TreeGridFooter {
  protected renderRow(
    row: TreeRow,
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
    index: number,
    region?: RowRegion,
    stickyIndex = 0,
  ): TemplateResult {
    const rc = this.rowContext(row, leaves, widths, index, region);
    if (row.kind !== 'node') return this.renderNotice(row, rc.levelVars, index);
    const { node, rx, dnd, rowEx, s } = rc;
    const cells = this.renderRowCells(rc);
    return html`<div
        class=${this.rowClassNames(rc) + (rc.flash ? ' agg-flash' : '')}
        part=${this.intl.rowParts(rc.expandable, rc.open, rc.checked, row.level - 1)}
        role="row"
        data-key=${region === 'context' ? row.key : node.id}
        data-context=${region === 'context' ? 'true' : nothing}
        data-sticky=${region === 'sticky' ? 'true' : nothing}
        style=${this.rowInlineStyle(rc, stickyIndex)}
        data-region=${region ?? nothing}
        data-pinned=${rc.pinSide ?? nothing}
        aria-description=${rc.rr.description ?? this.a11y.rowDescription(row) ?? nothing}
        tabindex=${region === 'context' || region === 'sticky' ? '-1' : this.expansion.tabIndexFor(node.id)}
        aria-level=${this.a11y.levelOf(row)}
        aria-setsize=${this.a11y.setsizeOf(row)}
        aria-posinset=${row.posinset}
        aria-rowindex=${index}
        aria-expanded=${rc.expandable ? String(rc.open) : nothing}
        draggable=${this.externalDragEnabled ? 'true' : nothing}
        data-dragging=${dnd.dragging ?? nothing}
        data-drop=${dnd.drop ?? nothing}
        data-drop-invalid=${dnd.invalid ?? nothing}
        data-dirty=${rowEx.dirty ?? nothing}
        data-dirty-descendant=${rowEx.ancestor ?? nothing}
        data-filter-state=${rc.fstate === 'none' ? nothing : rc.fstate}
        data-active-match=${this.query.activeMatch.id === node.id ? '' : nothing}
        aria-selected=${rc.selOn ? String(rc.checked) : nothing}
        aria-busy=${s.loadState === 'loading' ? 'true' : nothing}
        aria-label=${s.filler ? this.fillerLabel(node) : (this.a11y.rowLabel(row) ?? nothing)}
      >
        ${cells}${this.dnd.renderIndicator(node.id)}
      </div>
      ${region ? nothing : rx.renderDetail(row, rc.label0 || node.id)}`;
  }

  /** Renders the cells of a row, honoring column windows and spans. */
  protected renderRowCells(rc: RowCtx): TemplateResult[] {
    const cells: TemplateResult[] = [];
    for (let i = 0; i < (rc.fw ? 0 : rc.leaves.length); i++) {
      if (this.colKeep && !this.colKeep.has(i)) continue;
      const span = rc.spans.get(i) ?? 1;
      cells.push(this.renderDataCell(rc, i, span));
      i += span - 1;
    }
    if (rc.fw) cells.push(this.renderFullWidthCell(rc));
    return cells;
  }

  /** Per-row values shared by the row, its cells and its notice. */
  protected rowContext(
    row: TreeRow,
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
    index: number,
    region: RowRegion | undefined,
  ): RowCtx {
    const node = row.node;
    const s = nodeState(node);
    const { rowx: rx, selection: sel, colsUi: ui } = this;
    const open = this.model.isExpanded(node.id);
    const selOn = sel.mode !== 'none' && sel.unit === 'row';
    return {
      row,
      node,
      s,
      leaves,
      widths,
      index,
      region,
      rx,
      sel,
      ui,
      open,
      selOn,
      rr: rx.rowRules(row),
      pinSide: region ? undefined : rx.pinnedSide(node.id),
      ph: this.scale.placeholders,
      fw: rx.fullWidth(node),
      levelVars: cssomStyle({
        '--_level': String(row.level - 1),
        ...(this.indentSize !== undefined
          ? { '--_indent': `${this.indentSize}px` }
          : {}),
      }),
      heightStyle: this.rowHeightStyle(row, index),
      expandable: this.model.isExpandable(node),
      fstate: this.query.rowState(node.id),
      checked: selOn && sel.getCheckState(node.id) === 'checked',
      label0: this.cellText(s.row, this.treeField),
      spans: ui.spanMap(s.row, leaves),
      treeId: this.treeField,
      viewRow: this.edit.viewRow(node.id, s.row),
      tokens: this.intl.rowTokens(s.row, node.id, row.level - 1),
      dnd: this.dnd.rowState(node.id),
      rowEx: this.editUi.rowExtras(node.id),
      flash: false,
    };
  }

  /** Block size style of a row: fixed height, or minimum when heights are auto. */
  protected rowHeightStyle(
    row: TreeRow,
    index: number,
  ): Record<string, string> {
    const height = this.colsUi.heightOf(row, index - 2);
    return this.rowHeightMode === 'auto'
      ? { 'min-block-size': `${height}px` }
      : { 'block-size': `${height}px` };
  }

  /** CSS class list of a row element. */
  protected rowClassNames(rc: RowCtx): string {
    const { row, node, s, region, rr } = rc;
    return [
      'row',
      `${this.levelClassPrefix ?? 'war-tree-level-'}${row.level - 1}`,
      s.filler ? 'filler' : '',
      region === 'top' || region === 'bottom' ? 'pinned-row' : '',
      region === 'context' ? 'ancestor-context' : '',
      region === 'sticky' ? 'sticky-row' : '',
      this.scale.highlightId === node.id ? 'flash-target' : '',
      rc.pinSide ? 'pin-placeholder' : '',
      rr.cls,
      this.intl.rowClassOf(s.row, node.id, row.level - 1),
      this.levelTint ? 'tinted' : '',
      rc.checked ? 'selected' : '',
      rc.fstate === 'context' && this.query.isContext(node.id)
        ? (this.contextRowClass ?? 'war-context-row')
        : '',
      this.expansion.isEntering(row.key) ? 'entering' : '',
      this.expansion.isRevealed(row.key)
        ? this.expansion.reducedMotion()
          ? 'revealed static'
          : 'revealed'
        : '',
    ]
      .filter(Boolean)
      .join(' ');
  }

  /** Inline style of a row element: sticky index, enter animation, heights, tokens. */
  protected rowInlineStyle(
    rc: RowCtx,
    stickyIndex: number,
  ): ReturnType<typeof cssomStyle> {
    const { row, region, rr, tokens } = rc;
    const duration = this.expandAnimation?.duration ?? 200;
    return cssomStyle({
      '--_sticky-i': region === 'sticky' ? String(stickyIndex) : undefined,
      '--_enter-dur': this.expandAnimation ? `${duration}ms` : undefined,
      '--_enter-ease': this.expandAnimation?.easing,
      ...rc.heightStyle,
      ...rr.style,
      ...tokens.level,
      ...tokens.row,
      ...(this.levelTint
        ? { '--_tint': `${Math.min(30, (row.level - 1) * this.levelTint)}%` }
        : {}),
    });
  }

  /** Per-cell values: column, value, state, aggregate, rules and rendered content. */
  protected cellParts(rc: RowCtx, i: number): CellParts {
    const { row, node, leaves, widths, ui, rx } = rc;
    const leaf = leaves[i]!;
    const def = ui.cols.resolved(leaf.def);
    const value = ui.cols.valueOf(leaf.def, rc.viewRow);
    const ctx = {
      row: rc.viewRow,
      value,
      level: row.level - 1,
      isExpanded: rc.open,
      hasChildren: rc.expandable,
      column: leaf.def,
      highlight: (text: string) => this.query.highlight(text),
      ...this.intl.templateContext(),
    };
    const isTree = leaf.id === rc.treeId;
    const st = this.editUi.cellState(node.id, leaf.id, leaf.def);
    const agg = rx.aggregateOf(node, leaf.def);
    if (agg && rx.flash.has(node.id)) rc.flash = true;
    const mg = rx.mergeOf(row.key, leaf.id);
    const rules = rx.cellRules(
      leaf.def,
      node,
      agg ? agg.value : value,
      !!agg,
      row.level - 1,
    );
    const parts = { leaf, def, value, ctx, isTree, st, agg, mg, rules };
    const base = this.cellBase(rc, parts);
    const content = rules.marks.length ? html`${base}${rules.marks}` : base;
    const tpl =
      isTree && rc.region === 'context' && this.ancestorContextRowRenderer
        ? this.ancestorContextRowRenderer(node, row.level - 1)
        : isTree && st.editing === undefined && !agg
          ? rx.templateFor(node, row.level - 1)
          : undefined;
    return {
      ...parts,
      pin: this.pinStyle(leaves, widths, i),
      extra:
        typeof def.cellClass === 'function'
          ? def.cellClass(ctx)
          : (def.cellClass ?? ''),
      content,
      tpl,
      num: isTree && rx.numberingOn() ? rx.getRowPath(node.id) : '',
    };
  }
}
