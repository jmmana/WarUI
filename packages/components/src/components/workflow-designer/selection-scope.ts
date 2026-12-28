/** What "select all" and "invert" mean under `options.selectAllScope`. */
import { getHiddenSteps } from '@warlockcode/warui-core/workflow-designer/read';
import type { WorkflowValue } from '@warlockcode/warui-core/workflow-designer/types';
import { getSelectableIds } from './lock.js';
import { computeSelectable } from './selection-state.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

/** The step whose contents are in use: the selected one, or the one around it. */
function getContainer(
  flow: WorkflowValue,
  selected: string | undefined,
): string | undefined {
  if (selected && flow.steps.some((step) => step.parent === selected))
    return selected;
  return flow.steps.find((step) => step.id === selected)?.parent;
}

/** The ids of the scope that may be selected. */
export function getScope(host: WarWorkflowDesigner): string[] {
  const { flow } = host;
  const scope = host.options.selectAllScope ?? 'diagram';
  const hidden = getHiddenSteps(flow);
  const container = getContainer(flow, host.selectedIds.at(-1));
  const steps = flow.steps.filter((step) =>
    scope === 'container' ? step.parent === container : !hidden.has(step.id),
  );
  const ids = new Set(steps.map((step) => step.id));
  const isInside = (end: string | null) => end === null || ids.has(end);
  const connections =
    scope === 'nodes-only'
      ? []
      : flow.connections.filter((c) => isInside(c.from) && isInside(c.to));
  const all = [...steps, ...connections].map((item) => item.id);
  return computeSelectable(host, getSelectableIds(flow, host.options, all));
}
