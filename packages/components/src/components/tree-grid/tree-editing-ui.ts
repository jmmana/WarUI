import type { TreeColumnDef } from './tree-columns.js';
import { ck, type TreeEditing } from './tree-editing.js';
import { type TemplateResult, nothing, html } from 'lit';
import { TreeEditingUiEditors } from './tree-editing-ui-editors.js';


/** Editors, keyboard and pointer handling for the tree grid. */
export class TreeEditingUi extends TreeEditingUiEditors {

  // ------------------------------------------------------------ rendering

  /** Attributes that describe the editing state of one cell. */
  cellState(id: string, col: string, def: TreeColumnDef) {
    const ed = this.ed;
    const active = ed.mode !== 'none';
    const issue = ed.issues.get(ck(id, col));
    const dirty = ed.isCellDirty(id, col) && this.g.dirtyIndicator !== 'none';
    return {
      readonly: active && !ed.editable(id, col) ? 'true' : undefined,
      invalid: issue && issue.severity === 'error' ? 'true' : undefined,
      editing: this.isEditing(id, col) ? '' : undefined,
      dirty: dirty ? 'true' : undefined,
      pending: ed.pending.has(ck(id, col)) ? 'true' : undefined,
      batch:
        dirty && ed.mode === 'batch' && this.g.highlightPending !== false
          ? ''
          : undefined,
      title:
        issue && this.g.errorDisplay === 'tooltip' ? issue.message : undefined,
      editable: active && !!def && ed.editable(id, col) ? '' : undefined,
    };
  }


  /** The content of a cell while it is edited, shown pending, or invalid. */
  cellExtras(id: string, col: string): TemplateResult | typeof nothing {
    const ed = this.ed;
    const key = ck(id, col);
    const issue = ed.issues.get(key);
    const parts: TemplateResult[] = [];
    if (ed.pending.has(key))
      parts.push(
        html`<span
          class="edit-pending"
          role="status"
          aria-label=${this.grid.intl.getBuiltInText('ui.validating', 'Validating')}
        ></span>`,
      );
    if (issue && this.g.errorDisplay !== 'none')
      parts.push(
        html`<span
          class="edit-error"
          data-severity=${issue.severity}
          data-kind=${issue.kind}
          role=${issue.severity === 'error' ? 'alert' : 'status'}
          >${issue.message}</span
        >`,
      );
    if (ed.isCellDirty(id, col) && this.g.dirtyIndicator !== 'none')
      parts.push(html`<span class="sr-only">${this.grid.intl.getBuiltInText('ui.modified', 'modified')}</span>`);
    return parts.length ? html`${parts}` : nothing;
  }


  /** Save and cancel buttons of a row that is being edited. */
  renderRowActions(id: string): TemplateResult | typeof nothing {
    if (!this.ed.rows.has(id) || !this.g.rowEditActions) return nothing;
    const name = this.label(id);
    return html`<span class="row-actions">
      <button type="button" data-row-action="save" aria-label=${this.grid.intl.getBuiltInText('ui.saveRow', 'Save {name}', { name })}>
        ${this.grid.intl.getBuiltInText('ui.save', 'Save')}
      </button>
      <button
        type="button"
        data-row-action="cancel"
        aria-label=${this.grid.intl.getBuiltInText('ui.cancelRow', 'Cancel editing {name}', { name })}
      >
        ${this.grid.intl.getBuiltInText('ui.cancel', 'Cancel')}
      </button>
    </span>`;
  }


  renderBar(): TemplateResult | typeof nothing {
    const ed = this.ed;
    const parts: TemplateResult[] = [];
    if (this.g.batchToolbar && ed.mode === 'batch') {
      const n = ed.changes.size;
      parts.push(
        html`<div
          @click=${(e: MouseEvent) => this.onClick(e)}
          class="batch-bar"
          part="batch-bar"
          role="toolbar"
          aria-label=${this.grid.intl.getBuiltInText('ui.pendingChanges', 'Pending changes')}
        >
          <button type="button" data-batch="save" ?disabled=${n === 0}>
            ${this.grid.intl.getBuiltInText('ui.saveAll', 'Save all')}
          </button>
          <button type="button" data-batch="discard" ?disabled=${n === 0}>
            ${this.grid.intl.getBuiltInText('ui.discardAll', 'Discard all')}
          </button>
          <span class="batch-count" role="status" aria-live="polite"
            >${this.grid.intl.getBuiltInText('ui.pendingCount', '{n, plural, one {# pending change} other {# pending changes}}', { n })}</span
          >
        </div>`,
      );
    }
    this.renderValidationSummary(ed, parts);
    return html`${parts}`;
  }


  /** Renders the list of validation problems of the grid. */
  private renderValidationSummary(ed: TreeEditing, parts: TemplateResult[]) {
    if (this.g.validationSummary) {
      const list = [...ed.issues.values()];
      if (list.length)
        parts.push(
          html`<ul
            @click=${(e: MouseEvent) => this.onClick(e)}
            class="validation-summary"
            part="validation-summary"
            aria-label=${this.grid.intl.getBuiltInText('ui.issues', 'Validation issues')}
          >
            ${list.map(
              (i) =>
                html`<li data-severity=${i.severity}>
                  <button type="button" data-issue-link=${i.id}>
                    ${i.path.join(' / ')}${i.field ? ` · ${i.field}` : ''}
                  </button>
                  <span>${i.message}</span>
                </li>`,
            )}
          </ul>`,
        );
    }
    parts.push(
      html`<div class="sr-only" role="status" aria-live="polite">
        ${ed.announcement}
      </div>`,
    );
  }


  rowExtras(id: string): {
    dirty: string | undefined;
    ancestor: string | undefined;
  } {
    const ed = this.ed;
    if (this.g.dirtyIndicator === 'none' || this.g.trackChanges === false)
      return { dirty: undefined, ancestor: undefined };
    const dirty = ed.getDirtyNodes().includes(id);
    const open = this.grid.isExpanded(id);
    const ancestor =
      !open && this.g.dirtyPropagation !== false && ed.dirtyAncestors().has(id);
    return {
      dirty: dirty ? 'true' : undefined,
      ancestor: ancestor ? 'true' : undefined,
    };
  }
}

