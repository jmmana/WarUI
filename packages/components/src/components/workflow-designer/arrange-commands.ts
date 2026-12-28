/** Aligning and spreading the selected steps, as one edit each. */
import {
  diagramAlign,
  diagramDistribute,
} from '@warlockcode/warui-core/diagram/snapping';
import type {
  WorkflowAlignment,
  WorkflowBounds,
  WorkflowPoint,
} from '@warlockcode/warui-core/workflow-designer/types';
import type { EditingController } from './editing-controller.js';
import { getLocked } from './lock.js';
import { applyPlaces, getPlaces, getRects } from './move-commands.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

type Box = WorkflowBounds & { id: string };

/** The selected steps with their boxes, in the order they were selected. */
function getChosen(host: WarWorkflowDesigner): Box[] {
  const rects = getRects(host);
  return host.selectedIds.flatMap((id) => {
    const rect = rects.get(id);
    return rect ? [{ id, ...rect }] : [];
  });
}

/** The box the others are aligned to: the locked steps, or the one asked for. */
function getReference(
  host: WarWorkflowDesigner,
  boxes: readonly Box[],
): WorkflowBounds {
  const locked = getLocked(host.flow);
  const fixed = boxes.filter((box) => locked.has(box.id));
  const wanted = host.options.alignReference;
  const chosen = fixed.length
    ? fixed
    : wanted === 'first-selected'
      ? boxes.slice(0, 1)
      : wanted === 'last-selected'
        ? boxes.slice(-1)
        : boxes;
  const x = Math.min(...chosen.map((box) => box.x));
  const y = Math.min(...chosen.map((box) => box.y));
  const right = Math.max(...chosen.map((box) => box.x + box.width));
  const bottom = Math.max(...chosen.map((box) => box.y + box.height));
  return { x, y, width: right - x, height: bottom - y };
}

/** Slides each card from where it was, unless motion is reduced. */
async function renderSlide(
  host: WarWorkflowDesigner,
  from: ReadonlyMap<string, WorkflowPoint>,
): Promise<void> {
  const view = host.ownerDocument.defaultView;
  if (view?.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  await host.updateComplete;
  const places = getPlaces(host, [...from.keys()]);
  for (const card of host.renderRoot.querySelectorAll<HTMLElement>('.card')) {
    const id = card.dataset.place!;
    const [old, now] = [from.get(id), places.get(id)];
    if (!old || !now || (old.x === now.x && old.y === now.y)) continue;
    const translate = `${old.x - now.x}px ${old.y - now.y}px`;
    card.animate?.([{ translate }, { translate: '0 0' }], {
      duration: 200,
      easing: 'ease-out',
    });
  }
}

/** Moves the steps that are not locked to their new boxes and says so. */
function applyArranged(
  editing: EditingController,
  host: WarWorkflowDesigner,
  boxes: readonly Box[],
  key: string,
): boolean {
  const locked = getLocked(host.flow);
  const free = boxes.filter((box) => !locked.has(box.id));
  const before = getPlaces(
    host,
    free.map((box) => box.id),
  );
  const places = new Map(free.map(({ id, x, y }) => [id, { x, y }]));
  const label = host.getText(key, { count: free.length });
  if (!applyPlaces(editing, host, places, undefined, label)) return false;
  editing.tell(label);
  void renderSlide(host, before);
  return true;
}

/** Aligns the selected steps to `options.alignReference`. */
export function applyAlign(
  editing: EditingController,
  host: WarWorkflowDesigner,
  to: WorkflowAlignment,
): boolean {
  const boxes = getChosen(host);
  if (boxes.length < 2) return false;
  const page = getReference(host, boxes);
  const aligned = diagramAlign(boxes, to, 'page', { page }) as Box[];
  return applyArranged(editing, host, aligned, 'workflowEdit_align');
}

/** Spreads three or more selected steps between the outermost ones. */
export function applyDistribute(
  editing: EditingController,
  host: WarWorkflowDesigner,
  direction: 'horizontal' | 'vertical',
  by: 'center' | 'gap' = 'center',
): boolean {
  const boxes = getChosen(host);
  if (boxes.length < 3) return false;
  const axis = direction === 'horizontal' ? 'x' : 'y';
  const spread = diagramDistribute(boxes, axis, by) as Box[];
  return applyArranged(editing, host, spread, 'workflowEdit_distribute');
}
