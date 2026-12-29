/** The changes of every node at once. */
import type { TreeViewHost } from './tree-view-host.js';
import type { CheckModel } from './tree-view-check-model.js';

/** Checks or unchecks every node; says whether anything changed. */
export function applyAll(
  model: CheckModel,
  checked: boolean,
  force: boolean,
): boolean {
  return model
    .getNodes()
    .map((node) => model.setNode(node, checked, true, force))
    .includes(true);
}

/** Turns every free box over; locked and disabled ones stay. */
export function applyInverted(
  host: TreeViewHost,
  model: CheckModel,
  force: boolean,
): boolean {
  const { checkMode } = host;
  const targets = model
    .getNodes()
    .filter(
      (node) =>
        model.isCheckable(node) &&
        (checkMode !== 'cascade' || !model.computeKids(node).length) &&
        (force || model.isFree(node)),
    );
  for (const node of targets)
    if (!model.checked.delete(node.id)) model.checked.add(node.id);
  model.resetCache();
  return targets.length > 0;
}
