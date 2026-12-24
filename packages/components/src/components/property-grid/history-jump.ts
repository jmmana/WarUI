/** `goTo`: several undos or redos as one change. */
import { getState, type Edit } from './grid-state.js';
import { createReverseStep, getPresentStep, isOutdated } from './history.js';
import { applyAway } from './history-away.js';
import { emitHistory } from './history-events.js';
import {
  applyRevalidation,
  emitAnnouncement,
  getMessages,
} from './history-announce.js';
import { createExpanded } from './history-collections.js';
import { closeMerge } from './history-merge.js';
import { hasHistory } from './history-options.js';
import { getAwayOwner, type Owner } from './history-owners.js';
import { handleReveal } from './history-reveal.js';
import { getPath, isEqual } from './object-path.js';
import { isAccepted } from './property-changing.js';
import {
  applyChanges,
  createBatchId,
  createWritten,
} from './property-write.js';
import type { GridContext } from './features/grid.js';

/** The steps of one owner, played on copies before anything is written. */
interface Play {
  readonly owner: Owner | undefined;
  readonly from: readonly object[];
  to: readonly object[];
  readonly edits: Edit[];
}

/** Plays the steps; those the data no longer fits are left out of both. */
function createPlays(
  context: GridContext,
  steps: readonly Edit[][],
  undo: boolean,
): { plays: Play[]; kept: Edit[][] } {
  const { host } = context;
  const plays = new Map<Owner | undefined, Play>();
  const kept: Edit[][] = [];
  for (const step of steps) {
    const owner = getAwayOwner(host, step);
    let play = plays.get(owner);
    if (!play) {
      const from = (owner ?? getState(host)).targets;
      plays.set(owner, (play = { owner, from, to: from, edits: [] }));
    }
    if (isOutdated(play.to[0], step, undo)) continue;
    const ordered = undo ? createReverseStep(step) : step;
    const expanded = createExpanded(play.to, ordered);
    if (!expanded) continue;
    const edits = getPresentStep(host, play.to, expanded);
    play.to = play.to.map((target, i) =>
      createWritten(target, edits, i, false, false),
    );
    play.edits.push(...edits);
    kept.push(step);
  }
  return { plays: [...plays.values()], kept };
}

/** One edit per property: from what it holds to where the steps leave it. */
function createNet({ from, to, edits }: Play): Edit[] {
  const last = new Map<string, Edit>();
  for (const edit of edits) {
    const key = JSON.stringify(edit.path);
    const skip = last.get(key)?.skip;
    last.delete(key);
    last.set(key, {
      ...edit,
      // The net change of several operations is not one operation.
      list: undefined,
      ...(skip && { skip: skip.map((one, i) => one && !!edit.skip?.[i]) }),
    });
  }
  return [...last.values()]
    .map((edit) => ({
      ...edit,
      before: from.map((target) => getPath(target, edit.path)),
      after: to.map((target) => getPath(target, edit.path)),
    }))
    .filter((edit) => !isEqual(edit.before, edit.after));
}

/** Writes every owner, or none when a `war-change` listener cancels one. */
function applyPlays(
  context: GridContext,
  plays: readonly Play[],
  source: 'undo' | 'redo',
): readonly string[] | false | undefined {
  const nets = plays
    .map((play) => ({ play, edits: createNet(play) }))
    .filter(({ edits }) => edits.length);
  const isAllowed = nets.every(({ play, edits }) =>
    isAccepted(context, edits, source, play.from),
  );
  if (!isAllowed) return false;
  const batchId = createBatchId();
  for (const { play, edits } of nets)
    if (play.owner) applyAway(context, edits, play.owner, source, batchId);
    else applyChanges(context, edits, source, batchId, 'done');
  return nets.find(({ play }) => !play.owner)?.edits[0]?.path;
}

/**
 * Undoes or redoes until `index` steps are applied. False out of range, when
 * already there, while a transaction is open or when the change is canceled.
 */
export function applyJump(
  context: GridContext,
  index: number,
  mayFocus = true,
): boolean {
  const { host } = context;
  const state = getState(host);
  const { past, future, batch, transaction } = state;
  const all = past.length + future.length;
  const isAsked = Number.isInteger(index) && index >= 0 && index <= all;
  if (!isAsked || index === past.length || batch || transaction) return false;
  if (!hasHistory(host)) return false;
  const undo = index < past.length;
  const keep = undo ? index : all - index;
  const list = undo ? past : future;
  const steps = list.slice(keep).reverse();
  const { plays, kept } = createPlays(context, steps, undo);
  state.drafts.clear();
  if (steps.flat().some((edit) => edit.list)) state.nodes.clear();
  const before = getMessages(context);
  const source = undo ? 'undo' : 'redo';
  const path = applyPlays(context, plays, source);
  if (path === false) return false;
  closeMerge(host);
  state.past = undo ? list.slice(0, keep) : [...past, ...kept];
  state.future = undo ? [...future, ...kept] : list.slice(0, keep);
  emitHistory(host, 'jump');
  const errors = applyRevalidation(context, kept, before);
  const kind = kept.length < steps.length ? 'skipped' : source;
  emitAnnouncement(context, kind, source, kept, errors);
  host.requestUpdate();
  if (path) void handleReveal(context, path, mayFocus);
  return true;
}
