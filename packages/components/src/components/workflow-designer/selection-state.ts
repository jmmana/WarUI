/** The selection every designer keeps, before any optional code arrives. */
import type { WorkflowSelectionSource } from '@warlockcode/warui-core/workflow-designer/types';
import type { WorkflowDesignerBase } from './designer-base.js';

/** The selected steps, then the selected connections. */
export function getSelected(host: WorkflowDesignerBase): string[] {
  return [...host.selectedIds, ...host.ui.selectedConnections];
}

/** The ids that are in the flow and may be selected. */
export function computeSelectable(
  host: WorkflowDesignerBase,
  ids: readonly string[],
): string[] {
  const { steps, connections } = host.flow;
  const known = new Set(
    [...steps, ...connections]
      .filter((item) => item.selectable !== false)
      .map((item) => item.id),
  );
  return [...new Set(ids)].filter((id) => known.has(id));
}

/** Shows ids as selected and says so to who listens to `war-select`. */
export function applySelection(
  host: WorkflowDesignerBase,
  ids: readonly string[],
): void {
  if (getSelected(host).join('\n') === ids.join('\n')) return;
  const steps = new Set(host.flow.steps.map((step) => step.id));
  const stepIds = ids.filter((id) => steps.has(id));
  const links = ids.filter((id) => !steps.has(id));
  host.selectedIds = stepIds;
  host.ui.selectedConnections = links;
  host.notify('select', { stepIds, connectionId: links[0] ?? null });
}

/** Reports a change of the selection; a controlled one is left to its owner. */
export function handleSelectionRequest(
  host: WorkflowDesignerBase,
  ids: readonly string[],
  source: WorkflowSelectionSource,
): void {
  if (source === 'user' && host.options.selectable === false) return;
  const current = computeSelectable(host, ids);
  const before = getSelected(host);
  const added = current.filter((id) => !before.includes(id));
  const removed = before.filter((id) => !current.includes(id));
  if (!added.length && !removed.length) return;
  if (host.selection === undefined) applySelection(host, current);
  host.notify('selection-change', { added, removed, current, source });
}

/** Takes a new `selection`, the first `defaultSelection`, or drops deleted ids. */
export function syncSelection(
  host: WorkflowDesignerBase,
  changed: Map<string, unknown>,
): void {
  const wanted =
    host.selection ?? (host.hasUpdated ? undefined : host.defaultSelection);
  if (wanted && (changed.has('selection') || changed.has('value'))) {
    applySelection(host, computeSelectable(host, wanted));
    return;
  }
  if (!changed.has('value') || !host.hasUpdated) return;
  const items = [...host.flow.steps, ...host.flow.connections];
  const before = getSelected(host);
  const current = before.filter((id) => items.some((item) => item.id === id));
  if (current.length === before.length) return;
  applySelection(host, current);
  const removed = before.filter((id) => !current.includes(id));
  const detail = { added: [], removed, current, source: 'api' };
  host.notify('selection-change', detail);
}
