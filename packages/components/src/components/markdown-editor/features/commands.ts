/**
 * Commands: running the built-in formatting commands and custom ones, their
 * pressed states and undo groups. Loaded on the first command that needs it.
 */
import { devWarn } from '../../../base/dev-warn.js';
import type { WarFeatureController } from '../../../base/features.js';
import { createRunContext } from '../markdown-editor-command-run.js';
import { getCommandList } from '../markdown-editor-command-table.js';
import { getMarkdownEditorInternals } from '../markdown-editor-internals.js';
import { BUILT_IN_RUNS } from '../md-command-builtins.js';
import type { WarMarkdownEditor } from '../war-markdown-editor.js';

export { handleCommand } from '../markdown-editor-command-run.js';
export { openGroup, closeGroup, handleTransaction } from '../markdown-editor-command-groups.js';

/** The pressed state of every toggle command. */
export function getStates(
  editor: WarMarkdownEditor,
): Record<string, boolean | 'mixed'> {
  const { commands } = getMarkdownEditorInternals(editor);
  const states: Record<string, boolean | 'mixed'> = {};
  for (const { id, toggle } of getCommandList(editor)) {
    if (!toggle) continue;
    try {
      const command = commands.get(id) ?? BUILT_IN_RUNS[id];
      states[id] =
        command?.isActive?.(createRunContext(editor, id, undefined)) ?? false;
    } catch (error) {
      devWarn('war-markdown-editor', `isActive of "${id}" threw: ${String(error)}`);
      states[id] = false;
    }
  }
  return states;
}

/** Says when a pressed state changes, at most once per frame. */
export function createController(
  editor: WarMarkdownEditor,
): WarFeatureController {
  let frame = 0;
  let last = '';
  const check = (): void => {
    frame = 0;
    const states = getStates(editor);
    const key = JSON.stringify(states);
    if (key === last) return;
    const first = last === '';
    last = key;
    if (!first)
      editor.dispatchEvent(
        new CustomEvent('war-activestatechange', {
          detail: { states },
          bubbles: true,
          composed: true,
        }),
      );
  };
  const schedule = (): void => {
    frame ||= requestAnimationFrame(check);
  };
  const events = ['war-selectionchange', 'war-change', 'war-modechange'];
  return {
    hostConnected() {
      for (const name of events) editor.addEventListener(name, schedule);
      schedule();
    },
    hostDisconnected() {
      for (const name of events) editor.removeEventListener(name, schedule);
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}
