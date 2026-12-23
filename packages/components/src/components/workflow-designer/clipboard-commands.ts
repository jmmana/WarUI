/** Copy and paste within one designer. */
import * as model from '@warlockcode/warui-core/workflow-designer/model';
import type { EditingController } from './editing-controller.js';
import { getPlaces } from './move-commands.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

const OFFSET = { x: 24, y: 24 };

/** Keeps the selected steps, where they are, and the connections among them. */
export function handleCopy(
  editing: EditingController,
  host: WarWorkflowDesigner,
): void {
  const copied = model.copySteps(host.flow, host.selectedIds);
  if (!copied.steps.length) return;
  const ids = copied.steps.map((step) => step.id);
  const places = getPlaces(host, ids);
  editing.clipboard = structuredClone({
    steps: copied.steps.map((step) => {
      const position = places.get(step.id);
      return position ? { ...step, position } : step;
    }),
    connections: copied.connections,
  });
  editing.pasteCount = 0;
  host.notify('copy', { ids });
  editing.say('workflowCopied', { count: ids.length });
  host.requestUpdate();
}

/** A negative offset does not push a paste past the canvas origin. */
function computeInside(from: number, by: number): number {
  return Math.max(Math.min(0, from), from + by);
}

/** The clipboard, moved so that it does not hide what it came from. */
function computeShifted(editing: EditingController, host: WarWorkflowDesigner) {
  const { pasteOffset = OFFSET, cascade } = host.options.clipboard ?? {};
  const times = cascade === false ? 1 : editing.pasteCount + 1;
  const { steps, connections } = editing.clipboard!;
  return {
    steps: steps.map((step) => {
      if (!step.position) return step;
      const x = computeInside(step.position.x, pasteOffset.x * times);
      const y = computeInside(step.position.y, pasteOffset.y * times);
      return { ...step, position: { x, y } };
    }),
    connections,
  };
}

/** Adds the clipboard under new ids, selects it and focuses its first step. */
export function handlePaste(
  editing: EditingController,
  host: WarWorkflowDesigner,
): void {
  if (!editing.clipboard) return;
  const create = host.options.clipboard?.idGenerator;
  const { value, ids, renamed } = model.pasteSteps(
    host.flow,
    computeShifted(editing, host),
    create && ((step) => create(step.id, step.type)),
  );
  if (!editing.change(value, 'paste')) return;
  editing.pasteCount += 1;
  host.choose(ids);
  host.notify('paste', { ids: Object.fromEntries(renamed) });
  editing.say('workflowPasted', { count: ids.length });
  const [first] = ids;
  if (first !== undefined) void host.focusElement(first);
}
