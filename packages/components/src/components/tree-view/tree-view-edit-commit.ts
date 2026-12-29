/** Ending an edit: normalize, validate, parse, set and persist. */
import {
  resolveValueError,
  loadAsyncCheck,
  closeCheck,
} from './tree-view-edit-check.js';
import { formatName } from './tree-view-edit-rules.js';
import {
  getSaveError,
  loadPersistResult,
  setNodeValue,
} from './tree-view-edit-save.js';
import type { EditContext, EditSession } from './tree-view-edit-session.js';
import type {
  WarTreeEditEndReason,
  WarTreeEditError,
} from './tree-view-edit-types.js';

export interface CommitContext extends EditContext {
  /** Closes the editor; `war-edit-end` is sent once. */
  end(session: EditSession, reason: WarTreeEditEndReason): void;
  cancel(
    session: EditSession,
    reason: WarTreeEditEndReason,
    cause?: string,
  ): void;
  flag(key: string, error: WarTreeEditError | undefined): void;
  /** The server has the node: it is no longer new. */
  confirm(key: string): void;
  saveOptimistic(key: string, value: unknown, previousValue: unknown): void;
}

/** The value after validation, or what to do about it being wrong. */
async function getVerdict(
  context: CommitContext,
  session: EditSession,
  value: string,
): Promise<{ error: WarTreeEditError | undefined } | 'wait'> {
  const sync = resolveValueError(context, session, value);
  if (sync || !context.host.validateAsync || value === session.original)
    return { error: sync };
  const isSettled = session.checked === value && !session.isChecking;
  if (isSettled) return { error: session.error };
  const run =
    session.checked === value && session.check
      ? session.check
      : loadAsyncCheck(context, session, value);
  if (context.host.commitWhilePending === 'block') {
    context.announceText(context.host.message('treeView.editWait'));
    return 'wait';
  }
  return { error: await run };
}

/** Applies the invalid-commit policy; `true` lets the commit go on. */
function setInvalid(
  context: CommitContext,
  session: EditSession,
  reason: WarTreeEditEndReason,
  error: WarTreeEditError,
): boolean {
  const { host } = context;
  const policy = host.invalidCommitAction;
  if (policy === 'allow-flagged') return true;
  if (policy === 'block' && reason !== 'blur') {
    context.setError(session, error);
    context.announceEvent('error', { error: error.message });
    return false;
  }
  context.announceText(
    host.message('treeView.editReverted', { reason: error.message }),
  );
  context.cancel(
    session,
    reason === 'blur' ? 'blur-invalid' : reason,
    'invalid',
  );
  return false;
}

/** Turns the text into the value to store; a parser that throws is an error. */
function parseValue(
  context: CommitContext,
  session: EditSession,
  text: string,
): { value: unknown } | undefined {
  try {
    const parse = context.host.editValueParser;
    return { value: parse ? parse(text, session.item) : text };
  } catch (error) {
    console.error(error);
    context.setError(session, context.getError('parse'));
    return undefined;
  }
}

/** Writes the name and says so; `false` when the setter refused it. */
function apply(
  context: CommitContext,
  session: EditSession,
  value: unknown,
  reason: WarTreeEditEndReason,
): boolean {
  if (!setNodeValue(context, session.key, value)) {
    context.cancel(session, reason, 'setter-rejected');
    return false;
  }
  context.host.emitEvent('edit-commit', {
    ...context.getDetail(session),
    value,
    previousValue: session.original,
  });
  context.announceEvent('commit', {
    oldValue: session.original,
    newValue: String(value),
  });
  return true;
}

/** Pessimistic mode: the editor waits, read only, for the server. */
async function handlePessimisticSave(
  context: CommitContext,
  session: EditSession,
  value: unknown,
  reason: WarTreeEditEndReason,
): Promise<boolean> {
  const abort = (session.abort = new AbortController());
  session.isSaving = true;
  context.announceText(context.host.message('treeView.editSaving'));
  context.host.requestUpdate();
  let answer: unknown;
  try {
    answer = await loadPersistResult(
      context,
      session.key,
      value,
      session.original,
      abort,
    );
  } catch (error) {
    if (context.getSession() !== session) return false;
    session.isSaving = false;
    const shown = getSaveError(context, error);
    context.setError(session, shown);
    context.announceEvent('error', { error: shown.message });
    context.host.emitEvent('persist-error', {
      nodeId: session.key,
      node: session.item,
      attemptedValue: value,
      previousValue: session.original,
      error,
    });
    return false;
  }
  if (context.getSession() !== session) return false;
  session.isSaving = false;
  const kept = typeof answer === 'string' ? answer : value;
  if (!apply(context, session, kept, reason)) return false;
  context.confirm(session.key);
  context.end(session, reason);
  return true;
}

async function handleCommit(
  context: CommitContext,
  session: EditSession,
  reason: WarTreeEditEndReason,
): Promise<boolean> {
  const { host } = context;
  const text = formatName(session.value, host.editNormalize);
  const isNew = context.isNew(session.key);
  if (isNew && !text) {
    context.cancel(session, reason, 'empty');
    return true;
  }
  if (text === session.original && !host.commitUnchanged && !isNew) {
    context.flag(session.key, undefined);
    context.end(session, reason);
    return true;
  }
  const verdict = await getVerdict(context, session, text);
  if (verdict === 'wait' || context.getSession() !== session) return false;
  const { error } = verdict;
  if (error && !setInvalid(context, session, reason, error)) return false;
  const parsed = parseValue(context, session, text);
  if (!parsed) return false;
  if (parsed.value === session.original && !host.commitUnchanged && !isNew) {
    context.end(session, reason);
    return true;
  }
  context.flag(session.key, error);
  closeCheck(session);
  const hasServer = !!host.onEditPersist;
  if (hasServer && host.saveMode === 'pessimistic')
    return handlePessimisticSave(context, session, parsed.value, reason);
  if (!apply(context, session, parsed.value, reason)) return false;
  context.end(session, reason);
  if (hasServer)
    context.saveOptimistic(session.key, parsed.value, session.original);
  else context.confirm(session.key);
  return true;
}

/** Commits once however many times it is asked while under way. */
export async function resolveCommit(
  context: CommitContext,
  session: EditSession,
  reason: WarTreeEditEndReason,
): Promise<boolean> {
  if (session.isCommitting) return false;
  session.isCommitting = true;
  try {
    return await handleCommit(context, session, reason);
  } finally {
    session.isCommitting = false;
  }
}
