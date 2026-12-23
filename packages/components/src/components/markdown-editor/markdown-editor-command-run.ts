/** Runs one command: events, checks, history and the result. */
import { devWarn } from '../../base/dev-warn.js';
import { BUILT_IN_RUNS } from './md-command-builtins.js';
import {
  createContext,
  getCommandInfo,
  isCommandEnabled,
} from './markdown-editor-command-table.js';
import { applyCommit, applyState } from './markdown-editor-source.js';
import { setSelection } from './markdown-editor-value.js';
import { emitHistory } from './markdown-editor-history.js';
import { getMarkdownEditorHost } from './markdown-editor-host.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import type {
  WarMarkdownEditorCommandContext,
  WarMarkdownEditorCommandOptions,
  WarMarkdownEditorCommandResult,
} from './markdown-editor-command-types.js';
import type { WarMarkdownEditor } from './war-markdown-editor.js';

type Result = WarMarkdownEditorCommandResult;

const running = new WeakMap<WarMarkdownEditor, Set<string>>();

/** A context whose writes join the open undo group. */
export function createRunContext(
  editor: WarMarkdownEditor,
  id: string,
  args: unknown,
  callOriginal?: (args?: unknown) => unknown,
): WarMarkdownEditorCommandContext {
  const write = (state: { text: string; start: number; end: number }): void => {
    const group = getMarkdownEditorInternals(editor).commandGroup;
    applyState(getMarkdownEditorHost(editor), state, 'api', group);
  };
  return createContext(editor, id, args, write, callOriginal);
}

/** Runs a command through its wrappers, down to what it replaced. */
function handleChain(
  editor: WarMarkdownEditor,
  id: string,
  args: unknown,
): unknown {
  const { commands, wrappers } = getMarkdownEditorInternals(editor);
  const custom = commands.get(id);
  const builtIn = BUILT_IN_RUNS[id];
  const runs = [
    ...(wrappers.get(id) ?? []),
    custom && ((c: WarMarkdownEditorCommandContext) => custom.run(c)),
    builtIn && ((c: WarMarkdownEditorCommandContext) => builtIn.run(c)),
  ].filter((run) => !!run);
  const call = (at: number, given: unknown): unknown =>
    runs[at]?.(
      createRunContext(editor, id, given, (next = given) => call(at + 1, next)),
    );
  return call(0, args);
}

/** Keeps the state a command starts from, to record it or to put it back. */
function getStart(editor: WarMarkdownEditor) {
  const internals = getMarkdownEditorInternals(editor);
  const { start, end } = editor.getSelection();
  const text = editor.text;
  const saved = internals.history.save();
  if (text === internals.lastText)
    internals.history.record({ text, start, end }, internals.commandGroup);
  return { text, start, end, saved };
}

type Start = ReturnType<typeof getStart>;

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

/** Puts the document back after a command threw, and says so. */
function handleFailure(
  editor: WarMarkdownEditor,
  id: string,
  from: Start,
  error: unknown,
): Result {
  const host = getMarkdownEditorHost(editor);
  const internals = getMarkdownEditorInternals(editor);
  if (editor.text !== from.text) applyCommit(host, from.text, 'api');
  setSelection(host, from.start, from.end);
  internals.history.load(from.saved);
  internals.lastText = editor.text;
  internals.meta = undefined;
  devWarn('war-markdown-editor', `command "${id}" failed: ${String(error)}`);
  host.emit('commanderror', { id, error });
  return { ok: false, changed: false, reason: 'error', error };
}

/** Runs the command itself; a synchronous one answers without waiting. */
function handleRun(
  editor: WarMarkdownEditor,
  id: string,
  args: unknown,
): Result | Promise<Result> {
  const replay = id === 'undo' || id === 'redo';
  const from = replay ? undefined : getStart(editor);
  const text = editor.text;
  const end = (): Result => ({
    ok: true,
    changed: replay ? editor.text !== text : setHistoryEnd(editor, text),
  });
  const fail = (error: unknown): Result =>
    handleFailure(editor, id, from ?? getStart(editor), error);
  try {
    const done = handleChain(editor, id, args);
    return done instanceof Promise ? done.then(end, fail) : end();
  } catch (error) {
    return fail(error);
  }
}

/** Why the arguments do not fit a command's schema, or undefined when they do. */
function getArgsProblem(
  editor: WarMarkdownEditor,
  id: string,
  args: unknown,
): string | undefined {
  const { commands } = getMarkdownEditorInternals(editor);
  const schema = (commands.get(id) ?? BUILT_IN_RUNS[id])?.argsSchema;
  const given = (args ?? {}) as Record<string, unknown>;
  for (const [name, type] of Object.entries(schema ?? {})) {
    if (given[name] === undefined && type.endsWith('?')) continue;
    if (typeof given[name] !== type.replace('?', ''))
      return `Argument "${name}" must be a ${type.replace('?', '')}.`;
  }
  return undefined;
}

const getRefused = (reason: Result['reason'], error?: unknown): Result => ({
  ok: false,
  changed: false,
  reason,
  ...(error === undefined ? {} : { error }),
});

/** Why a command cannot start, or undefined when it can. */
function getRefusal(
  editor: WarMarkdownEditor,
  id: string,
  args: unknown,
): Result | undefined {
  if (!editor.isConnected) return getRefused('not-ready');
  if (!getCommandInfo(editor, id)) return getRefused('unknown');
  if (!isCommandEnabled(editor, id)) return getRefused('disabled');
  const problem = getArgsProblem(editor, id, args);
  return problem ? getRefused('invalid-args', problem) : undefined;
}

/**
 * Fires the events around a command and runs it. A command asked again while
 * it is still running, such as from its own event handler, is refused.
 */
export function handleCommand(
  editor: WarMarkdownEditor,
  id: string,
  args: unknown,
  options: WarMarkdownEditorCommandOptions = {},
): Promise<Result> {
  const host = getMarkdownEditorHost(editor);
  const busy = running.get(editor) ?? new Set<string>();
  running.set(editor, busy);
  if (busy.has(id)) return Promise.resolve(getRefused('reentrant'));
  busy.add(id);
  const source = options.source ?? 'api';
  const detail = { id, args, source };
  const started = performance.now();
  const finish = (result: Result): Result => {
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
    busy.delete(id);
    return result;
  };
  const blocked =
    getRefusal(editor, id, args) ??
    (host.emit('beforecommand', detail, { cancelable: true })
      ? getRefusal(editor, id, detail.args)
      : getRefused('cancelled'));
  const result = blocked ?? handleRun(editor, id, detail.args);
  return result instanceof Promise
    ? result.then(finish)
    : Promise.resolve(finish(result));
}
