/** Writing a name into the data and keeping it in the server, with rollback. */
import { TreeModel } from '../tree-grid/tree-model.js';
import type { EditContext } from './tree-view-edit-session.js';
import type { WarTreeEditError } from './tree-view-edit-types.js';

interface Save {
  /** The last value the server is known to have. */
  confirmed: unknown;
  attempted: unknown;
  queued: { value: unknown } | undefined;
  isRunning: boolean;
  error: string | undefined;
  abort: AbortController | undefined;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** A stored value as text; anything that is not a primitive shows empty. */
export function formatValue(value: unknown): string {
  if (typeof value === 'string') return value;
  return typeof value === 'number' || typeof value === 'boolean'
    ? String(value)
    : '';
}

/** The value the editor starts from, also used to tell an unchanged name. */
export function getEditValue(context: EditContext, key: string): string {
  const { host } = context;
  const node = context.getNode(key)!;
  if (!host.editValueGetter) return host.data.rawLabel(node);
  return formatValue(host.editValueGetter(host.data.item(node)));
}

/** Puts `value` in the node; `false` when the setter refuses it. */
export function setNodeValue(
  context: EditContext,
  key: string,
  value: unknown,
): boolean {
  const { host } = context;
  const node = context.getNode(key);
  const data = node?.row;
  if (!isRecord(data)) return false;
  let row = data;
  if (host.editValueSetter) {
    const result = host.editValueSetter(row, value);
    if (result === false) return false;
    if (isRecord(result)) row = result;
  } else {
    const path = host.labelField.split('.');
    const last = path.pop()!;
    let target = row;
    for (const part of path) {
      const next = (target[part] ??= {});
      if (!isRecord(next)) return false;
      target = next;
    }
    target[last] = value;
  }
  TreeModel.upgrade(host.data.model).applyTransaction({ update: [row] });
  host.requestUpdate();
  return true;
}

/** Calls `onEditPersist`, failing with `timeout` past `persistTimeout`. */
export function loadPersistResult(
  context: EditContext,
  key: string,
  value: unknown,
  previousValue: unknown,
  abort: AbortController,
): Promise<unknown> {
  const { host } = context;
  const limit = host.persistTimeout;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stopped = new Promise<never>((_, reject) => {
    const fail = (code: string) =>
      reject(new Error(host.message(`treeView.${code}`)));
    if (limit > 0)
      timer = setTimeout(() => {
        // Reject first: aborting rejects with the other text.
        fail('editTimeout');
        abort.abort();
      }, limit);
    abort.signal.addEventListener('abort', () => fail('editSaveFailed'));
  });
  const node = context.getNode(key)!;
  const change = {
    nodeId: key,
    node: host.data.item(node),
    value,
    previousValue,
    isNew: context.isNew(key),
    signal: abort.signal,
  };
  const run = Promise.resolve().then(() => host.onEditPersist!(change));
  return Promise.race([run, stopped]).finally(() => clearTimeout(timer));
}

/** What a failure says. */
export const getErrorText = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

/** Optimistic saving: one request per node at a time, the latest name last. */
export class OptimisticSaves {
  readonly #saves = new Map<string, Save>();

  constructor(
    private readonly context: EditContext,
    private readonly saved: (key: string) => void,
    private readonly discard: (key: string) => void,
  ) {}

  getState(key: string): { isSaving: boolean; error: string | undefined } {
    const save = this.#saves.get(key);
    return { isSaving: !!save?.isRunning, error: save?.error };
  }

  /** Saves a value already written in the data. */
  add(key: string, value: unknown, previousValue: unknown): void {
    const save = this.#saves.get(key);
    if (save?.isRunning) {
      save.queued = { value };
      return;
    }
    const next: Save = {
      // After a failure the data already holds the confirmed value again.
      confirmed: previousValue,
      attempted: value,
      queued: undefined,
      isRunning: false,
      error: undefined,
      abort: undefined,
    };
    this.#saves.set(key, next);
    void this.#handleSave(key, next);
  }

  retry(key: string): boolean {
    const save = this.#saves.get(key);
    if (!save?.error || !setNodeValue(this.context, key, save.attempted))
      return false;
    save.error = undefined;
    void this.#handleSave(key, save);
    return true;
  }

  /** Drops every pending save without touching the tree again. */
  abortAll(): void {
    const saves = [...this.#saves.values()];
    this.#saves.clear();
    for (const save of saves) save.abort?.abort();
  }

  async #handleSave(key: string, save: Save): Promise<void> {
    save.isRunning = true;
    const abort = (save.abort = new AbortController());
    this.context.host.requestUpdate();
    const sent = save.attempted;
    let answer: unknown;
    let failure: { error: unknown } | undefined;
    try {
      answer = await loadPersistResult(
        this.context,
        key,
        sent,
        save.confirmed,
        abort,
      );
    } catch (error) {
      failure = { error };
    }
    // Unmounted, or the node is gone: nothing left to update.
    if (this.#saves.get(key) !== save || !this.context.getNode(key)) return;
    save.isRunning = false;
    if (!failure) save.confirmed = sent;
    if (save.queued) {
      save.attempted = save.queued.value;
      save.queued = undefined;
      return this.#handleSave(key, save);
    }
    if (failure) return this.#handleFailure(key, save, failure.error);
    this.#saves.delete(key);
    if (typeof answer === 'string' && answer !== sent)
      setNodeValue(this.context, key, answer);
    this.saved(key);
    this.context.host.requestUpdate();
  }

  #handleFailure(key: string, save: Save, error: unknown): void {
    const { host } = this.context;
    const node = host.data.item(this.context.getNode(key)!);
    const detail = {
      nodeId: key,
      node,
      attemptedValue: save.attempted,
      previousValue: save.confirmed,
      error,
    };
    const isNew = this.context.isNew(key);
    save.error = getErrorText(error);
    host.emitEvent('persist-error', detail);
    this.context.announceEvent('rollback', {
      oldValue: formatValue(save.confirmed),
      newValue: formatValue(save.attempted),
      error: save.error,
      node,
    });
    if (isNew) {
      this.#saves.delete(key);
      return this.discard(key);
    }
    setNodeValue(this.context, key, save.confirmed);
    host.requestUpdate();
  }
}

/** The error shown in a pessimistic editor when saving failed. */
export const getSaveError = (
  context: EditContext,
  error: unknown,
): WarTreeEditError =>
  context.getError('save', {}, getErrorText(error) || undefined);
