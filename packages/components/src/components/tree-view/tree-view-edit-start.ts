/** Starting an edit, or refusing to. */
import { getEditRule, getFallbackKeys } from './tree-view-edit-rows.js';
import { getEditValue } from './tree-view-edit-save.js';
import type { EditContext, EditSession } from './tree-view-edit-session.js';

export interface StartContext extends EditContext {
  getEditId(): number;
  setSession(session: EditSession | undefined): void;
  /** Where the focus may go if the edited node is removed. */
  setFallback(keys: string[]): void;
  stop(): Promise<boolean>;
}

/** Opens the editor; an open one is committed first. */
export async function openEdit(
  context: StartContext,
  key: string,
  options: { trigger?: string; value?: string } = {},
): Promise<boolean> {
  const { host } = context;
  const trigger = options.trigger ?? 'api';
  if (!host.hasUpdated) await host.updateComplete;
  if (!host.editable || !context.getNode(key)) return false;
  const open = context.getSession();
  if (open?.key === key) return true;
  if (open && !(await context.stop())) return false;
  const node = context.getNode(key);
  if (!node) return false;
  const rule = getEditRule(host, node);
  if (!rule.isEditable) return emitRefusal(context, key, trigger, rule.reason);
  for (const ancestor of host.data.model.getAncestors(key))
    host.expand(ancestor.id);
  host.requestUpdate();
  await host.updateComplete;
  if (!host.visibleRows().some((row) => row.key === key)) return false;
  // Another start may have won while this one waited.
  if (context.getSession()) return false;
  return openSession(context, key, trigger, options.value);
}

function openSession(
  context: StartContext,
  key: string,
  trigger: string,
  initial: string | undefined,
): boolean {
  const { host } = context;
  const node = context.getNode(key)!;
  const original = getEditValue(context, key);
  const session: EditSession = {
    editId: context.getEditId(),
    key,
    trigger,
    item: host.data.item(node),
    original,
    value: initial ?? original,
    error: undefined,
    isComposing: false,
    isChecking: false,
    isSaving: false,
    isCommitting: false,
    check: undefined,
    checked: undefined,
    abort: undefined,
    timer: undefined,
  };
  context.setSession(session);
  const detail = {
    ...context.getDetail(session),
    value: session.value,
    setInitialValue: (value: string) => (session.value = value),
  };
  if (!host.emitEvent('edit-start', detail, true)) {
    context.setSession(undefined);
    return emitRefusal(context, key, trigger, '');
  }
  // A handler may have stopped it.
  if (context.getSession() !== session) return false;
  context.setFallback(getFallbackKeys(host, node));
  context.announceEvent('editStart', {
    oldValue: host.data.label(node),
    node: session.item,
  });
  host.requestUpdate();
  return true;
}

function emitRefusal(
  context: StartContext,
  key: string,
  trigger: string,
  reason: string,
): false {
  const node = context.getNode(key)!;
  context.host.emitEvent('edit-refused', {
    nodeId: key,
    node: context.host.data.item(node),
    trigger,
    editId: context.getEditId(),
    reason,
  });
  context.announceText(
    context.host.message('treeView.editRefused', {
      label: context.host.data.label(node),
      reason,
    }),
  );
  return false;
}
