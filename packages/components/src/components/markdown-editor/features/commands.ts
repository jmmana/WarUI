/**
 * Commands: the built-in formatting commands, custom ones and undo groups.
 * Loaded on the first call to a command method.
 */
import { devWarn } from '../../../base/dev-warn.js';
import type { WarFeatureController } from '../../../base/features.js';
import { getMarkdownEditorInternals } from '../markdown-editor-internals.js';
import { isCommandEnabled, createContext, handleCommand } from '../markdown-editor-command-run.js';
import { MdCommandRegistry } from '../md-command-registry.js';
import type { WarMarkdownEditor } from '../war-markdown-editor.js';

export { handleCommand, isCommandEnabled };
export { openGroup, closeGroup, handleTransaction } from '../markdown-editor-command-groups.js';

const registries = new WeakMap<WarMarkdownEditor, MdCommandRegistry>();

/** The command table of an editor, with what was asked before it loaded applied. */
export function getRegistry(editor: WarMarkdownEditor): MdCommandRegistry {
  let registry = registries.get(editor);
  if (!registry) registries.set(editor, (registry = new MdCommandRegistry()));
  const internals = getMarkdownEditorInternals(editor);
  for (const change of internals.commandQueue.splice(0))
    try {
      change(registry);
    } catch (error) {
      devWarn('war-markdown-editor', String(error));
      editor.dispatchEvent(
        new CustomEvent('war-commanderror', {
          detail: { error },
          bubbles: true,
          composed: true,
        }),
      );
    }
  return registry;
}

/** The pressed state of every toggle command. */
export function getStates(
  editor: WarMarkdownEditor,
): Record<string, boolean | 'mixed'> {
  const states: Record<string, boolean | 'mixed'> = {};
  for (const command of getRegistry(editor).list()) {
    if (!command.toggle) continue;
    try {
      states[command.id] =
        command.isActive?.(createContext(editor, command.id, undefined)) ?? false;
    } catch (error) {
      devWarn('war-markdown-editor', `isActive of "${command.id}" threw: ${String(error)}`);
      states[command.id] = false;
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
