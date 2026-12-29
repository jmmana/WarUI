/** `beforeChange`: accept, reject or transform an edit, now or later. */
import { getRegion } from './binding.js';
import { devWarn } from '../../base/dev-warn.js';
import { createPublicPath } from './object-path.js';
import { applyDirect, createCheck, handleCheckEnd } from './async-queue.js';
import { formatName } from './property-infer.js';
import { getRowId, getState, type Edit } from './grid-state.js';
import { createCurrent } from './async-write.js';
import { createStamped } from './reset-stamp.js';
import { applyEdit, type Outcome } from './property-commit.js';
import type {
  ChangeDecision,
  ProposedChange,
  WarPropertyChangeSource,
} from './property-grid-types.js';
import type { GridContext } from './features/grid.js';

interface Proposal {
  readonly context: GridContext;
  readonly edit: Edit;
  readonly source: WarPropertyChangeSource;
  readonly change: ProposedChange;
  /** What follows an accepted change; `applyEdit` unless given. */
  readonly next?: typeof applyEdit;
}

/** Tells the host and the user, and puts the cell back unless it may stay. */
function applyRejection(proposal: Proposal, reason: string): false {
  const { context, edit, change, source } = proposal;
  const { host, text } = context;
  const state = getState(host);
  const name = formatName(edit.path.at(-1)!);
  const message = reason || text('propertyGridRejected', { name });
  if (host.rejectMode === 'keepEditing')
    state.drafts.set(getRowId(edit.path), {
      text: String(edit.after[0]),
      message,
    });
  if (state.batch) state.batch.failed = true;
  if (state.transaction && source === 'api') state.transaction.isFailed = true;
  host.onChangeRejected?.(change, reason);
  getRegion(host).announce(message);
  host.requestUpdate();
  return false;
}

/** What the decision of the hook does with the edit. */
function applyDecision(
  proposal: Proposal,
  decision: ChangeDecision | undefined,
): Outcome {
  const { context, edit, source, next = applyEdit } = proposal;
  if (decision === 'reject') return applyRejection(proposal, '');
  if (typeof decision === 'object' && 'reject' in decision)
    return applyRejection(proposal, decision.reject);
  if (typeof decision !== 'object') return next(context, edit, source);
  const after = edit.after.map(() => decision.value);
  const isOwn = after.every((value, i) => value === edit.after[i]);
  const list = isOwn ? edit.list : undefined;
  // A value answered to a removal is written: the key stays.
  return next(context, { ...edit, after, list, removed: false }, source);
}

/** A hook that failed rejects the change. */
function applyFailure(proposal: Proposal, error: unknown): false {
  devWarn(
    proposal.context.host.localName,
    `beforeChange failed: ${String(error)}`,
    true,
  );
  return applyRejection(proposal, '');
}

/** Waits for the hook; a newer edit of the same cell, or unmounting, wins. */
async function resolveDecision(
  proposal: Proposal,
  pending: PromiseLike<ChangeDecision>,
  token: object,
): Promise<boolean> {
  const { context, edit } = proposal;
  const { host } = context;
  const state = getState(host);
  const id = getRowId(edit.path);
  const isStale = () => state.busy.get(id) !== token || !host.isConnected;
  host.requestUpdate();
  try {
    const decision = await pending;
    if (isStale()) return false;
    state.busy.delete(id);
    host.requestUpdate();
    const current = createCurrent(context, edit);
    return await applyDirect(host, () =>
      applyDecision({ ...proposal, edit: current }, decision),
    );
  } catch (error) {
    if (isStale()) return false;
    state.busy.delete(id);
    return applyFailure(proposal, error);
  }
}

/** Asks `beforeChange`, when there is one, and then commits. */
export function applyHook(
  context: GridContext,
  given: Edit,
  source: WarPropertyChangeSource,
  next = applyEdit,
): Outcome {
  const { host } = context;
  const state = getState(host);
  // Only the writes of the reset itself, not those of a listener it wakes.
  const edit = source === 'reset' ? createStamped(host, given) : given;
  const id = getRowId(edit.path);
  state.busy.delete(id);
  handleCheckEnd(host, id);
  if (!host.beforeChange) return next(context, edit, source);
  const [target] = state.targets;
  const change: ProposedChange = {
    path: createPublicPath(target, edit.path),
    prev: edit.before[0],
    next: edit.after[0],
    source,
  };
  const proposal = { context, edit, source, change, next };
  let decision: ChangeDecision | PromiseLike<ChangeDecision>;
  try {
    decision = host.beforeChange(change);
  } catch (error) {
    return applyFailure(proposal, error);
  }
  if (typeof (decision as PromiseLike<unknown>)?.then !== 'function')
    return applyDecision(proposal, decision as ChangeDecision);
  if (state.batch) {
    state.batch.failed = true;
    state.batch.error =
      'beforeChange must answer at once inside a transaction.';
    return false;
  }
  const token = {};
  state.busy.set(id, token);
  const answer = decision as PromiseLike<ChangeDecision>;
  // Handled when its turn comes; a rejection must not go unnoticed till then.
  void Promise.resolve(answer).catch(() => {});
  return createCheck(host, id, () => resolveDecision(proposal, answer, token));
}
