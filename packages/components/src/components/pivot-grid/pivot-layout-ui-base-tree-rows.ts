import { type TemplateResult, html } from 'lit';
import { windowRange } from './pivot-field-tree.js';
import { cssomStyle } from '../../base/cssom-style.js';
import type { TreeRow, FieldList } from './pivot-layout-aliases.js';
import { PivotLayoutChipBase } from './pivot-layout-ui-base-chip.js';

/** Renders the field tree rows of the field list controller. */
export abstract class PivotLayoutTreeRowsBase extends PivotLayoutChipBase {
  protected treeRows(): TemplateResult {
    const fl = this.host.fieldList ?? {};
    const rows = this.visibleRows();
    const itemHeight = fl.itemHeight ?? 28;
    const viewport = fl.viewportHeight ?? 280;
    const win =
      fl.virtualization === false
        ? { start: 0, end: rows.length, before: 0, after: 0 }
        : windowRange(rows.length, itemHeight, this.treeScroll, viewport);
    const inLayout = new Set([
      ...this.model.working.rows,
      ...this.model.working.columns,
      ...this.model.working.filters,
      ...this.model.working.values.map((v) => v.field),
    ]);
    return html`<div
      class="tree"
      part="tree"
      role="tree"
      aria-label=${this.t('fieldList.tree')}
      @scroll=${(e: Event) => {
        this.treeScroll = (e.target as HTMLElement).scrollTop;
        this.host.requestUpdate();
      }}
    >
      <div
        class="spacer"
        style=${cssomStyle({ 'block-size': `${win.before}px` })}
      ></div>
      ${rows
        .slice(win.start, win.end)
        .map((row) => row.node.kind === 'folder' ? this.renderTreeFolder(row) : this.renderTreeField(row, fl, inLayout))}
      <div
        class="spacer"
        style=${cssomStyle({ 'block-size': `${win.after}px` })}
      ></div>
    </div>`;
  }


  protected renderTreeFolder(row: TreeRow): TemplateResult {
    const { node, depth, setSize, posInSet } = row;
            return html`<div
                class="tree-item folder"
                role="treeitem"
                tabindex="0"
                data-folder=${node.id}
                aria-level=${depth + 1}
                aria-setsize=${setSize}
                aria-posinset=${posInSet}
                aria-expanded=${String(this.folderOpen(node.id))}
                data-depth=${Math.min(depth, 6)}
                @click=${() => this.toggleFolder(node.id)}
                @keydown=${(e: KeyboardEvent) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.toggleFolder(node.id);
                  }
                }}
              >
                <span aria-hidden="true"
                  >${this.folderOpen(node.id) ? '▾' : '▸'}</span
                >
                ${node.label}
              </div>`;
  }


  protected renderTreeField(row: TreeRow, fl: FieldList, inLayout: Set<string>): TemplateResult {
    const { node, depth, setSize, posInSet } = row;
            return html`<div
                class="tree-item field"
                role="treeitem"
                tabindex="0"
                draggable=${fl.allowDragDrop === false ? 'false' : 'true'}
                data-field=${node.id}
                data-id=${node.id}
                aria-level=${depth + 1}
                aria-setsize=${setSize}
                aria-posinset=${posInSet}
                aria-selected=${String(inLayout.has(node.id))}
                data-depth=${Math.min(depth, 6)}
                @dragstart=${() => this.dragStart(node.id)}
                @dragend=${() => this.cancelDrag()}
                @keydown=${(e: KeyboardEvent) => this.onChipKey(e, node.id, undefined)}
                @pointerdown=${(e: PointerEvent) => this.pointerDown(e, node.id, fl.allowDragDrop !== false)}
              >
                <input
                  type="checkbox"
                  aria-label=${node.label}
                  .checked=${inLayout.has(node.id)}
                  @change=${(e: Event) => this.toggleTreeField(node.id, (e.target as HTMLInputElement).checked)}
                />
                ${node.label}
              </div>`;
  }


  protected toggleTreeField(fieldId: string, on: boolean): void {
      if (on) {
        const numeric =
          this.host.fieldDefMap.get(fieldId)?.dataType ===
          'number';
        this.moveField(
          fieldId,
          numeric ? 'values' : 'rows',
          undefined,
          'api',
        );
      } else {
        const v = this.model.working.values
          .filter((x) => x.field === fieldId)
          .map((x) => x.id);
        for (const id of [fieldId, ...v])
          if (this.model.fieldInfo(id))
            this.model.removeField(id, 'api');
      }
  }
}
