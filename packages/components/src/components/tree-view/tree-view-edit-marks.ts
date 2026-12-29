/** The editor or the marks that one row shows. */
import { html, nothing } from 'lit';
import { getEditRule } from './tree-view-edit-rows.js';
import type { EditContext, EditSession } from './tree-view-edit-session.js';
import type { WarTreeNodeEditState } from './tree-view-edit-types.js';
import { renderEditor, type EditorActions } from './tree-view-edit-view.js';
import type { TreeViewRow } from './tree-view-data.js';
import type { RowEdit } from './tree-view-host.js';

export interface MarksContext extends EditContext {
  getNodeState(key: string): WarTreeNodeEditState;
  retrySave(key: string): boolean;
}

/** What one row adds to its usual look. */
export function getRowEdit(
  context: MarksContext,
  session: EditSession | undefined,
  row: TreeViewRow,
  actions: EditorActions,
): RowEdit {
  const { host } = context;
  const readOnly = host.editable && !getEditRule(host, row.node).isEditable;
  const state = context.getNodeState(row.key);
  const problem = state.invalid?.message ?? state.saveError;
  const id = `war-tree-state-${row.key}`;
  const indicator = host.readOnlyIndicator;
  return {
    editor: session ? renderEditor(context, session, actions) : undefined,
    isReadOnly: readOnly,
    readOnlyStyle: readOnly && indicator === 'dimmed' ? 'dimmed' : undefined,
    isBusy: state.saveState === 'saving' || !!session?.isSaving,
    describedBy: problem && !session ? id : undefined,
    marks: renderMarks(context, row.key, {
      problem,
      id,
      state,
      isLocked: readOnly && indicator === 'icon',
    }),
  };
}

/** Read only, saving or failed, after the label. */
function renderMarks(
  context: MarksContext,
  key: string,
  view: {
    problem: string | undefined;
    id: string;
    state: WarTreeNodeEditState;
    isLocked: boolean;
  },
) {
  const { host } = context;
  const { problem, id, state, isLocked } = view;
  return html`${
    isLocked
      ? html`<span part="node-state node-readonly" aria-hidden="true">🔒</span>`
      : nothing
  }${
    state.saveState === 'saving'
      ? html`<span part="node-state"
          >${host.message('treeView.editSaving')}</span
        >`
      : nothing
  }${
    problem
      ? html`<span part="node-state node-error" title=${problem}
            ><span aria-hidden="true">⚠</span
            ><span class="edit-hidden" id=${id}>${problem}</span></span
          >${
            state.saveState === 'error'
              ? html`<button
                  part="retry node-retry"
                  type="button"
                  tabindex="-1"
                  @click=${(event: Event) => {
                    event.stopPropagation();
                    context.retrySave(key);
                  }}
                >
                  ${host.message('treeView.editRetry')}
                </button>`
              : nothing
          }`
      : nothing
  }`;
}
