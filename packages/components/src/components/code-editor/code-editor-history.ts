import { getBridge } from './code-editor-shared.js';
import { MdHistory } from '../markdown-editor/md-history.js';
import type { CodeEditorHost } from './code-editor-bridge.js';

/** Undo and redo of the editor, on the snapshot history of the markdown editor. */
export interface EditorHistory {
  /** Stores the selection before an edit, or a whole new step. */
  record(group?: string): void;
  breakGroup(): void;
  /** Goes back (-1) or forward (1). */
  apply(step: number): void;
}

/** The undo group of an edit: typed words and runs of deletions merge. */
export function getEditGroup(inputType: string, data: string): string {
  if (inputType === 'insertText' && data && !/\s/.test(data)) return 'type';
  if (inputType === 'deleteContentBackward') return 'delete';
  return inputType === 'insertCompositionText' ? 'compose' : '';
}

/** Creates the history, with the text the editor had on focus as first step. */
export function createHistory(host: CodeEditorHost): EditorHistory {
  const history = new MdHistory();
  const input = getBridge(host).input();
  const { activeElement } = host.renderRoot as ShadowRoot;
  const first = input && activeElement === input;
  const text = first ? host.focusValue : (input?.value ?? '');
  history.reset({ text, start: text.length, end: text.length });
  const record = (group = ''): void => {
    const state = getBridge(host).state();
    // Large texts keep fewer steps so that memory stays bounded.
    history.max = state.text.length > 100_000 ? 50 : 200;
    history.record(state, group);
  };
  return {
    record,
    breakGroup: () => history.breakGroup(),
    apply: (step) => {
      if (host.readOnly || host.effectivelyDisabled) return;
      const next = step < 0 ? history.undo() : history.redo();
      if (next) getBridge(host).applyEdit(next);
    },
  };
}
