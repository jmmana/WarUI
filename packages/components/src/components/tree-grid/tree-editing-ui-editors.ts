import { type TreeNode, treeStr } from './tree-model.js';
import type { TreeColumnDef } from './tree-columns.js';
import { type TemplateResult, html, nothing } from 'lit';
import { ck, type TreeEditorContext } from './tree-editing.js';
import type { EditorEnv } from './tree-editing-ui-types.js';
import { TreeEditingUiKeys } from './tree-editing-ui-keys.js';

/** Rendering of the cell editors by kind. */
export abstract class TreeEditingUiEditors extends TreeEditingUiKeys {
  renderEditor(
    node: TreeNode,
    col: string,
    def: TreeColumnDef,
  ): TemplateResult {
    const id = node.id;
    const kind = this.editorKind(col);
    const par = this.params(def);
    const label = `${this.header(col)}: ${this.label(id)}`;
    const raw = this.draft(id, col);
    const onInput = (e: Event) => this.onInput(id, col, e);
    const invalid = this.ed.issues.get(ck(id, col))?.severity === 'error';
    const env: EditorEnv = {
      id,
      col,
      node,
      def,
      label,
      raw,
      invalid,
      onInput,
      par,
    };
    switch (kind) {
      case 'number':
        return this.renderNumberEditor(env);
      case 'date':
        return this.renderDateEditor(env);
      case 'select':
        return this.renderSelectEditor(env);
      case 'custom':
        return this.renderCustomEditor(env);
      default:
        return this.renderTextEditor(env);
    }
  }


  /** Renders the numeric editor of a cell. */
  protected renderNumberEditor(env: EditorEnv): TemplateResult {
    const { label, raw, invalid, onInput, par } = env;
    const num = typeof raw === 'number' ? raw : Number(raw);
    return html`<input
      class="editor"
      data-editor
      type="text"
      inputmode="decimal"
      role="spinbutton"
      aria-label=${label}
      aria-invalid=${invalid ? 'true' : nothing}
      aria-valuemin=${par.min ?? nothing}
      aria-valuemax=${par.max ?? nothing}
      aria-valuenow=${Number.isFinite(num) ? num : nothing}
      .value=${raw === null || raw === undefined ? '' : treeStr(raw)}
      @input=${onInput}
    />`;
  }


  /** Renders the date editor of a cell. */
  protected renderDateEditor(env: EditorEnv): TemplateResult {
    const { label, raw, invalid, onInput } = env;
    const v =
      raw instanceof Date
        ? raw.toISOString().slice(0, 10)
        : raw === null || raw === undefined
          ? ''
          : treeStr(raw).slice(0, 10);
    return html`<input
      class="editor"
      data-editor
      type="date"
      aria-label=${label}
      aria-invalid=${invalid ? 'true' : nothing}
      .value=${v}
      @input=${onInput}
      @change=${onInput}
    />`;
  }


  /** Renders the select editor of a cell. */
  protected renderSelectEditor(env: EditorEnv): TemplateResult {
    const { node, label, raw, invalid, onInput, par } = env;
    const opts = this.options(node, par);
    const known = opts.some((o) => treeStr(o.value) === treeStr(raw));
    return html`<select
      class="editor"
      data-editor
      aria-label=${label}
      aria-invalid=${invalid ? 'true' : nothing}
      ?disabled=${opts.length === 0}
      @change=${onInput}
    >
      ${
        !known
          ? html`<option value="" selected>
              ${opts.length ? '' : 'No options'}
            </option>`
          : nothing
      }
      ${opts.map(
        (o) =>
          html`<option
            value=${treeStr(o.value)}
            ?selected=${treeStr(o.value) === treeStr(raw)}
          >
            ${o.label}
          </option>`,
      )}
    </select>`;
  }


  /** Renders the custom editor slot of a cell. */
  protected renderCustomEditor(env: EditorEnv): TemplateResult {
    const { id, col, node, def, raw } = env;
    const slot = (
      def as { editorSlot?: (c: TreeEditorContext) => TemplateResult }
    ).editorSlot!;
    const ctx: TreeEditorContext = {
      value: raw,
      node,
      column: def,
      row: node.row,
      setValue: (v) => {
        this.ed.drafts.set(ck(id, col), v);
        this.ed.fire('value-change', {
          ...this.base(id, col),
          oldValue: raw,
          newValue: v,
        });
        this.ed.bump();
      },
      commit: () => {
        if (this.ed.rows.has(id)) void this.commitRow(id);
        else void this.commitCell();
      },
      cancel: () => {
        if (this.ed.rows.has(id)) this.cancelRow(id);
        else this.cancelCell();
      },
      focus: () => this.cellEl(id, col)?.focus(),
    };
    return html`<span class="custom-editor" data-custom-editor
      >${slot(ctx)}</span
    >`;
  }


  /** Renders the plain text editor of a cell. */
  protected renderTextEditor(env: EditorEnv): TemplateResult {
    const { label, raw, invalid, onInput } = env;
    return html`<input
      class="editor"
      data-editor
      type="text"
      aria-label=${label}
      aria-invalid=${invalid ? 'true' : nothing}
      .value=${raw === null || raw === undefined ? '' : treeStr(raw)}
      @input=${onInput}
    />`;
  }


  /** The always-visible checkbox of a checkbox-typed editable column. */
  renderCheckbox(id: string, col: string): TemplateResult {
    const value = !!this.ed.valueAt(id, col);
    const can = this.ed.editable(id, col);
    return html`<span
      class="chk-editor"
      data-checkbox-editor
      role="checkbox"
      aria-checked=${String(value)}
      aria-readonly=${can ? nothing : 'true'}
      aria-label=${`${this.header(col)}: ${this.label(id)}`}
      >${value ? '✓' : ''}</span
    >`;
  }
}
