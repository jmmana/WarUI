/** Delete and cut: the events, the announcements and the single history entry. */
import { getWithContents } from '@warlockcode/warui-core/workflow-designer/model';
import {
  planDeletion,
  type WorkflowDeletionPlan,
} from '@warlockcode/warui-core/workflow-designer/delete';
import type {
  WorkflowDanglingEdgePolicy,
  WorkflowDeletionResult,
} from '@warlockcode/warui-core/workflow-designer/types';
import type { EditingController } from './editing-controller.js';
import { getProtected } from './lock.js';
import { getStepName } from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

function getName(host: WarWorkflowDesigner, id: string): string {
  const step = host.flow.steps.find((item) => item.id === id);
  if (step) return getStepName(step, host.types, host.getText);
  const link = host.flow.connections.find((item) => item.id === id);
  return link ? host.getText('workflowConnection') : id;
}

/** Says, and shows, what was not done and what was joined. */
function setNotice(
  host: WarWorkflowDesigner,
  plan: WorkflowDeletionPlan,
  names: ReadonlyMap<string, string>,
): void {
  const name = (id: string | null) => names.get(id!) ?? String(id);
  const t = host.getText;
  const notes = [
    ...plan.bridged.map((c) =>
      t('workflowBridged', { from: name(c.from), to: name(c.to) }),
    ),
    ...plan.loops.map((id) => t('workflowLoopSkipped', { name: name(id) })),
  ];
  if (plan.skippedIds.length)
    notes.push(
      t('workflowNotDeletable', {
        names: plan.skippedIds.map(name).join(', '),
      }),
    );
  host.ui.notice = notes.join(' ');
}

/** The bridges the user keeps; null when the question is cancelled. */
async function resolveBridges(
  host: WarWorkflowDesigner,
  plan: WorkflowDeletionPlan,
): Promise<WorkflowDeletionPlan | null> {
  if (plan.bridged.length < 2) return plan;
  const { openBridgePrompt } = await import('./bridge-prompt.js');
  const chosen = await openBridgePrompt(host, plan.bridged);
  if (!chosen) return null;
  const dropped = new Set(plan.bridged.filter((c) => !chosen.includes(c)));
  return {
    ...plan,
    bridged: chosen,
    value: {
      steps: plan.value.steps,
      connections: plan.value.connections.filter((c) => !dropped.has(c)),
    },
  };
}

function createPlan(
  host: WarWorkflowDesigner,
  ids: readonly string[],
  policy: WorkflowDanglingEdgePolicy | undefined,
): WorkflowDeletionPlan {
  return planDeletion(host.flow, ids, {
    policy,
    isFirstOnly: host.options.bridgeStrategy === 'first-only',
  });
}

const EMPTY: WorkflowDeletionResult = {
  nodeIds: [],
  edgeIds: [],
  skippedIds: [],
  unknownIds: [],
};

/** Applies a plan as one change and says what it did. */
function applyDeletion(
  editing: EditingController,
  host: WarWorkflowDesigner,
  plan: WorkflowDeletionPlan,
  reason: 'remove' | 'cut',
): WorkflowDeletionResult {
  const { nodeIds, edgeIds, skippedIds, unknownIds } = plan;
  const names = new Map(
    [...host.flow.steps, ...plan.skippedIds.map((id) => ({ id }))].map((s) => [
      s.id,
      getName(host, s.id),
    ]),
  );
  const result = { nodeIds, edgeIds, skippedIds, unknownIds };
  if (!nodeIds.length && !edgeIds.length) {
    setNotice(host, plan, names);
    editing.live.announce(host.ui.notice);
    return result;
  }
  if (!editing.change(plan.value, reason)) return { ...EMPTY, unknownIds };
  const gone = new Set([...nodeIds, ...edgeIds]);
  host.choose(
    host.selectedIds.filter((id) => !gone.has(id)),
    'api',
  );
  setNotice(host, plan, names);
  const count = { nodes: nodeIds.length, edges: edgeIds.length };
  const said =
    reason === 'cut'
      ? host.getText('workflowCut', count)
      : host.getText('workflowDeleted', count);
  editing.tell(`${said} ${host.ui.notice}`.trim());
  host.notify('elements-deleted', { nodeIds, edgeIds });
  if (plan.bridged.length)
    host.notify('edges-bridged', { edges: plan.bridged });
  return result;
}

/** Deletes steps and connections by id, under the dangling-edge policy. */
export async function handleDeletion(
  editing: EditingController,
  host: WarWorkflowDesigner,
  ids: readonly string[],
  override?: WorkflowDanglingEdgePolicy,
  reason: 'remove' | 'cut' = 'remove',
): Promise<WorkflowDeletionResult> {
  const policy = override ?? host.options.danglingEdgePolicy;
  const kept = getProtected(host.flow, host.options);
  const all = getWithContents(host.flow, ids);
  let plan = createPlan(
    host,
    all.filter((id) => !kept.has(id)),
    policy,
  );
  const held = all.filter((id) => kept.has(id));
  if (held.length)
    plan = { ...plan, skippedIds: [...plan.skippedIds, ...held] };
  if (plan.nodeIds.length) {
    const detail = {
      ids: plan.nodeIds,
      policy,
      ...(plan.isBlocked && { blocked: 'connected' as const }),
    };
    const allowed = host.notify('before-node-delete', detail, {
      cancelable: true,
    });
    if (!allowed) return EMPTY;
  }
  if (plan.isBlocked) {
    host.ui.notice = host.getText('workflowBlocked');
    editing.live.announce(host.ui.notice);
    return { ...EMPTY, skippedIds: plan.nodeIds };
  }
  if (policy === 'bridge' && host.options.bridgeStrategy === 'prompt') {
    const before = host.value;
    const chosen = await resolveBridges(host, plan);
    if (!chosen || host.value !== before) return EMPTY;
    plan = chosen;
  }
  return applyDeletion(editing, host, plan, reason);
}
