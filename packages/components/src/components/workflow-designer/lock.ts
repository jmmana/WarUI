/** Which steps are locked, and what the lock mode takes away from them. */
import type {
  WorkflowOptions,
  WorkflowValue,
} from '@warlockcode/warui-core/workflow-designer/types';

const lockedByFlow = new WeakMap<WorkflowValue, ReadonlySet<string>>();

/** The locked steps; contents inherit the lock unless they set `locked` themselves. */
export function getLocked(flow: WorkflowValue): ReadonlySet<string> {
  // A flow is never changed in place, so one reading serves every card.
  let locked = lockedByFlow.get(flow);
  if (!locked) lockedByFlow.set(flow, (locked = computeLocked(flow)));
  return locked;
}

/** Reads the lock of every step and of the containers around it. */
function computeLocked(flow: WorkflowValue): ReadonlySet<string> {
  const steps = new Map(flow.steps.map((step) => [step.id, step]));
  return new Set(
    flow.steps
      .filter((step) => {
        const seen = new Set<string>();
        let at: typeof step | undefined = step;
        while (at && !seen.has(at.id)) {
          if (at.locked !== undefined) return at.locked;
          seen.add(at.id);
          at = steps.get(at.parent ?? '');
        }
        return false;
      })
      .map((step) => step.id),
  );
}

/** Ids without the ones a `no-select` lock keeps out of the selection. */
export function getSelectableIds(
  flow: WorkflowValue,
  options: WorkflowOptions,
  ids: readonly string[],
): string[] {
  if (options.lockMode !== 'no-select') return [...ids];
  const locked = getLocked(flow);
  return ids.filter((id) => !locked.has(id));
}

/** The locked steps a `full` or `no-select` lock also keeps from being deleted. */
export function getProtected(
  flow: WorkflowValue,
  options: WorkflowOptions,
): ReadonlySet<string> {
  const mode = options.lockMode ?? 'position';
  return mode === 'position' ? new Set() : getLocked(flow);
}
