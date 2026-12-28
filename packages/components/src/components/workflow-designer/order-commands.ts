/** Bringing steps over or under the ones that overlap them. */
import type { WorkflowZOrder } from '@warlockcode/warui-core/workflow-designer/types';
import type { EditingController } from './editing-controller.js';
import { getProtected } from './lock.js';
import { getRects } from './move-commands.js';
import { computeOrder, getLayers } from './order.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

/** True when the boxes of two steps cover each other. */
function createOverlaps(host: WarWorkflowDesigner) {
  const rects = getRects(host);
  return (a: string, b: string) => {
    const [first, second] = [rects.get(a), rects.get(b)];
    return Boolean(
      first &&
      second &&
      first.x < second.x + second.width &&
      second.x < first.x + first.width &&
      first.y < second.y + second.height &&
      second.y < first.y + first.height,
    );
  };
}

/** Says at which layer of its container the first step is now. */
function handleLayer(
  editing: EditingController,
  host: WarWorkflowDesigner,
  id: string,
) {
  for (const layer of getLayers(host.flow.steps).values()) {
    const at = layer.findIndex((step) => step.id === id);
    if (at >= 0)
      editing.say('workflowLayer', { position: at + 1, count: layer.length });
  }
}

/** Reorders steps, the selected ones by default, as one edit. */
export function applyOrder(
  editing: EditingController,
  host: WarWorkflowDesigner,
  command: WorkflowZOrder,
  ids: readonly string[] = host.selectedIds,
): boolean {
  const kept = getProtected(host.flow, host.options);
  const chosen = new Set(ids.filter((id) => !kept.has(id)));
  const order = computeOrder(
    host.flow.steps,
    chosen,
    command,
    createOverlaps(host),
  );
  if (!order.size) return false;
  const steps = host.flow.steps.map((step) =>
    order.has(step.id) ? { ...step, zIndex: order.get(step.id)! } : step,
  );
  const next = { steps, connections: host.flow.connections };
  const label = host.getText('workflowEdit_order');
  if (!editing.change(next, 'update', label)) return false;
  handleLayer(editing, host, [...chosen][0]!);
  host.notify('z-order-change', {
    ids: [...chosen],
    command,
    zIndex: Object.fromEntries(order),
  });
  return true;
}
