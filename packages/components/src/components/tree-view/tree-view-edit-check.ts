/** Checking the value of the open editor, at once and then asynchronously. */
import { getSameName, getRuleIssue } from './tree-view-edit-rules.js';
import type { EditContext, EditSession } from './tree-view-edit-session.js';
import type { WarTreeEditError } from './tree-view-edit-types.js';

/** The names of the other children of the parent. */
export function getSiblingNames(context: EditContext, key: string): string[] {
  const { data } = context.host;
  const node = context.getNode(key);
  const list = node?.parent ? node.parent.children : data.model.roots;
  return list
    .filter((other) => other !== node)
    .map((other) => data.label(other));
}

/** Built-in rules, then sibling names, then `validate`; the first failure wins. */
export function resolveValueError(
  context: EditContext,
  session: EditSession,
  value: string,
): WarTreeEditError | undefined {
  const { host } = context;
  const rules = host.editRules ?? {};
  const broken = getRuleIssue(value, rules);
  if (broken) return context.getError(broken.code, broken.detail);
  if (rules.uniqueAmongSiblings) {
    const same = getSameName(
      value,
      getSiblingNames(context, session.key),
      rules.uniqueCompare,
      host.closest('[lang]')?.getAttribute('lang') || 'en',
    );
    if (same !== undefined)
      return context.getError('duplicate', { name: same });
  }
  try {
    const message = host.validate?.(value, session.item);
    if (message) return context.getError('custom', {}, message);
  } catch (error) {
    console.error(error);
    return context.getError('custom');
  }
  return undefined;
}

/** Drops the pending asynchronous check of a session. */
export function closeCheck(session: EditSession): void {
  clearTimeout(session.timer);
  session.abort?.abort();
  session.abort = undefined;
  session.check = undefined;
  session.checked = undefined;
  session.isChecking = false;
}

/** Runs `validateAsync` for `value`; only the latest run is applied. */
export function loadAsyncCheck(
  context: EditContext,
  session: EditSession,
  value: string,
): Promise<WarTreeEditError | undefined> {
  // Said once for each pending period, not once for each request.
  const wasChecking = session.isChecking;
  closeCheck(session);
  const { host } = context;
  const abort = (session.abort = new AbortController());
  session.checked = value;
  session.isChecking = true;
  if (!wasChecking) context.announceText(host.message('treeView.editChecking'));
  host.requestUpdate();
  const limit = host.asyncValidateTimeout;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<WarTreeEditError>((resolve) => {
    if (limit > 0)
      timer = setTimeout(() => {
        abort.abort();
        resolve(context.getError('timeout'));
      }, limit);
  });
  const run = async (): Promise<WarTreeEditError | undefined> => {
    try {
      const message = await host.validateAsync!(value, session.item, {
        signal: abort.signal,
      });
      return message ? context.getError('async', {}, message) : undefined;
    } catch {
      return context.getError('unavailable');
    }
  };
  session.check = Promise.race([run(), late]).then((error) => {
    clearTimeout(timer);
    if (session.abort !== abort || context.getSession() !== session)
      return undefined;
    session.isChecking = false;
    context.setError(session, error);
    return error;
  });
  return session.check;
}

/** On each change: the immediate rules, then the delayed asynchronous one. */
export function handleValueChange(
  context: EditContext,
  session: EditSession,
  value: string,
): void {
  const wasChecking = session.isChecking;
  closeCheck(session);
  // A new request is about to replace the pending one.
  session.isChecking = wasChecking;
  const error = resolveValueError(context, session, value);
  context.setError(session, error);
  if (error || !context.host.validateAsync || value === session.original) {
    session.isChecking = false;
    return;
  }
  session.timer = setTimeout(
    () => void loadAsyncCheck(context, session, value),
    context.host.asyncValidateDebounce,
  );
}
