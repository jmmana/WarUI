/** Runs one command: events, checks, history and the result. */
import { devWarn } from '../../base/dev-warn.js';
import { getArgsProblem, type MdCommandRegistry } from './md-command-registry.js';
import { applyState } from './markdown-editor-source.js';
import { applySelection, getSelection } from './markdown-editor-value.js';
import { emitHistory } from './markdown-editor-history.js';
import { getMarkdownEditorHost } from './markdown-editor-host.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import type {
  WarMarkdownEditorCommandContext,
  WarMarkdownEditorCommandOptions,
  WarMarkdownEditorCommandResult,
} from './markdown-editor-command-types.js';
import type { WarMarkdownEditor } from './war-markdown-editor.js';

/** What a command sees of the editor at the moment it is asked. */
export function createContext(
  editor: WarMarkdownEditor,
  id: string,
  args: unknown,
  callOriginal: (args?: unknown) => unknown = () => undefined,
): WarMarkdownEditorCommandContext {
  const host = getMarkdownEditorHost(editor);
  return {
    editor,
    id,
    args,
    text: editor.text,
    selection: getSelection(host),
    insert: (text, select) => applySelection(host, text, select),
    replace: (state) => applyState(host, state, 'api', getGroup(editor)),
    callOriginal,
  };
}

const getGroup = (editor: WarMarkdownEditor): string =>
  getMarkdownEditorInternals(editor).commandGroup;

/** Whether a command exists and can run now; a check that throws says no. */
export function isCommandEnabled(
  editor: WarMarkdownEditor,
  registry: MdCommandRegistry,
  id: string,
): boolean {
  const command = registry.get(id);
  if (!command) return false;
  try {
    return command.isEnabled?.(createContext(editor, id, undefined)) !== false;
  } catch (error) {
    devWarn('war-markdown-editor', `isEnabled of "${id}" threw: ${String(error)}`);
    return false;
  }
}

/** Records the state before a command, so undo brings back the selection too. */
function setHistoryStart(editor: WarMarkdownEditor): string {
  const internals = getMarkdownEditorInternals(editor);
  const host = getMarkdownEditorHost(editor);
  const { start, end } = getSelection(host);
  const text = editor.text;
  if (text === internals.lastText)
    internals.history.record({ text, start, end }, internals.commandGroup);
  return text;
}

/** Records what a command wrote as its own undo step. */
function setHistoryEnd(editor: WarMarkdownEditor, before: string): boolean {
  const internals = getMarkdownEditorInternals(editor);
  const text = editor.text;
  if (text === before) return false;
  const { start, end } = internals.sel;
  internals.history.record({ text, start, end }, internals.commandGroup);
  internals.lastText = text;
  internals.meta = undefined;
  emitHistory(getMarkdownEditorHost(editor));
  return true;
}

/** Runs the command itself and describes what happened. */
async function handleRun(
  editor: WarMarkdownEditor,
  registry: MdCommandRegistry,
  id: string,
  args: unknown,
): Promise<WarMarkdownEditorCommandResult> {
  const replay = id === 'undo' || id === 'redo';
  const before = replay ? editor.text : setHistoryStart(editor);
  try {
    const done = registry.invoke(
      id,
      (given, original) => createContext(editor, id, given, original),
      args,
    );
    let changed = replay ? editor.text !== before : setHistoryEnd(editor, before);
    if (done instanceof Promise) {
      await done;
      changed = (!replay && setHistoryEnd(editor, before)) || changed;
    }
    return { ok: true, changed };
  } catch (error) {
    devWarn('war-markdown-editor', `command "${id}" failed: ${String(error)}`);
    return { ok: false, changed: editor.text !== before, reason: 'error', error };
  }
}

/** Why a command cannot start, or undefined when it can. */
function getRefusal(
  editor: WarMarkdownEditor,
  registry: MdCommandRegistry,
  id: string,
  args: unknown,
): WarMarkdownEditorCommandResult | undefined {
  const command = registry.get(id);
  const no = (
    reason: WarMarkdownEditorCommandResult['reason'],
    error?: unknown,
  ): WarMarkdownEditorCommandResult => ({
    ok: false,
    changed: false,
    reason,
    ...(error === undefined ? {} : { error }),
  });
  if (!editor.isConnected) return no('not-ready');
  if (!command) return no('unknown');
  if (!isCommandEnabled(editor, registry, id)) return no('disabled');
  const problem = getArgsProblem(command.argsSchema, args);
  return problem ? no('invalid-args', problem) : undefined;
}

/** Fires the events around a command and runs it. */
export async function handleCommand(
  editor: WarMarkdownEditor,
  registry: MdCommandRegistry,
  id: string,
  args: unknown,
  options: WarMarkdownEditorCommandOptions = {},
): Promise<WarMarkdownEditorCommandResult> {
  const host = getMarkdownEditorHost(editor);
  const source = options.source ?? 'api';
  const detail = { id, args, source };
  const started = performance.now();
  const blocked =
    getRefusal(editor, registry, id, args) ??
    (host.emit('beforecommand', detail, { cancelable: true })
      ? getRefusal(editor, registry, id, detail.args)
      : ({ ok: false, changed: false, reason: 'cancelled' } as const));
  const result =
    blocked ?? (await handleRun(editor, registry, id, detail.args));
  if (result.changed && options.announce) {
    getMarkdownEditorInternals(editor).dialectAnnouncement = options.announce;
    editor.requestUpdate();
  }
  host.emit('aftercommand', {
    id,
    args: detail.args,
    source,
    result,
    durationMs: performance.now() - started,
  });
  return result;
}
