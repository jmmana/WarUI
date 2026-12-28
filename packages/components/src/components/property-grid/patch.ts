/** `applyPatch`: an RFC 6902 list or a sparse object, all of it or nothing. */
import { applyHook } from './change-hook.js';
import { createRemovalEdit, getRefusal } from './key-removal.js';
import { devWarn } from '../../base/dev-warn.js';
import { computeDifferences } from './diff.js';
import { getState } from './grid-state.js';
import {
  applyRollback,
  closeTransaction,
  openTransaction,
} from './history-transaction.js';
import {
  createNodeCopy,
  createSnapshot,
  getPath,
  isCopyable,
} from './object-path.js';
import { applyValue, getMessage, type Outcome } from './property-commit.js';
import { createDraft, getMergeOperations } from './patch-operations.js';
import { isReadOnlyPath } from './read-only.js';
import type { GridContext } from './features/grid.js';

/** The writes of a patch: a list that changed is written whole. */
export function getWrites(
  before: object,
  after: object,
): { path: readonly string[]; removed: boolean }[] {
  const found = new Map<string, { path: string[]; removed: boolean }>();
  for (const { op, path } of computeDifferences(before, after)) {
    const at = path.findIndex(
      (_, end) => end > 0 && Array.isArray(getPath(after, path.slice(0, end))),
    );
    const keys = path.slice(0, at < 0 ? path.length : at);
    const removed = at < 0 && op === 'remove';
    found.set(keys.join('\n'), { path: keys, removed });
  }
  return [...found.values()];
}

/** True when the grid would accept this value at this path. */
function isWritable(
  context: GridContext,
  path: readonly string[],
  value: unknown,
): boolean {
  if (!path.length || isReadOnlyPath(context, path)) return false;
  const { invalidCommitPolicy } = context.host;
  return (
    invalidCommitPolicy === 'allowAndFlag' || !getMessage(context, path, value)
  );
}

/** True when the key can go from every object that has it. */
function isRemovable(context: GridContext, path: readonly string[]): boolean {
  if (isReadOnlyPath(context, path)) return false;
  const holders = getState(context.host).targets.map(
    (target) => getPath(target, path.slice(0, -1)) ?? {},
  );
  return !getRefusal(context, holders, path.at(-1)!);
}

/** Writes all as one step; a refusal puts back what was written. */
async function applyWrites(
  context: GridContext,
  writes: ReturnType<typeof getWrites>,
  draft: object,
): Promise<boolean> {
  const { targets } = getState(context.host);
  openTransaction(context);
  try {
    for (const { path, removed } of writes) {
      const done: Outcome = removed
        ? applyHook(context, createRemovalEdit(targets, path), 'api')
        : applyValue(context, path, getPath(draft, path), 'api');
      if (done === true || (await done)) continue;
      applyRollback(context);
      return false;
    }
  } catch (error) {
    applyRollback(context);
    throw error;
  }
  return closeTransaction(context);
}

/** Applies a patch to the edited objects; false, and nothing, when it fails. */
export async function applyGridPatch(
  context: GridContext,
  patch: unknown,
): Promise<boolean> {
  const { host } = context;
  const target = getState(host).targets[0];
  if (host.readOnly || !target) return false;
  const operations = Array.isArray(patch)
    ? patch
    : getMergeOperations(target, patch);
  const draft = createSnapshot(target, isCopyable, createNodeCopy);
  const misfit = createDraft(draft, operations);
  // The edited list itself keeps its length: only the app replaces it.
  const resized =
    Array.isArray(target) && (draft as unknown[]).length !== target.length;
  const refused = misfit ?? (resized ? '' : undefined);
  const writes = refused ? [] : getWrites(target, draft);
  const blocked = writes.find(({ path, removed }) =>
    removed
      ? !isRemovable(context, path)
      : !isWritable(context, path, getPath(draft, path)),
  );
  // Only the path is said: a value may be a secret.
  const reason = refused ?? blocked?.path.join('.');
  if (reason !== undefined) {
    devWarn(host.localName, `applyPatch: refused at "${reason}".`);
    return false;
  }
  return applyWrites(context, writes, draft);
}
