/** The snapping of one drag: the offset to use and the guide lines to draw. */
import type {
  WorkflowBounds,
  WorkflowPoint,
} from '@warlockcode/warui-core/workflow-designer/types';
import { getProjection } from './projection.js';
import { computeClamped, computeSnapped, type Guide } from './snap.js';
import { getStepName } from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

export interface Snapper {
  /** The offset for a pointer that is `raw` away from where it started. */
  compute(raw: WorkflowPoint, isBypassed: boolean): WorkflowPoint;
  /** What to say after the drop, when a step was aligned with another. */
  getAligned(): string | undefined;
  /** Removes the guide lines. */
  close(): void;
}

/** Draws the guides over the canvas, in place of the last ones. */
function renderGuides(
  host: WarWorkflowDesigner,
  guides: readonly Guide[],
): void {
  for (const line of host.renderRoot.querySelectorAll('.guide')) line.remove();
  const view = guides.length ? getProjection(host.renderRoot) : undefined;
  if (!view) return;
  for (const { axis, at, from, to } of guides) {
    const line = host.ownerDocument.createElement('div');
    const dashed = host.options.guideStyle === 'dashed' ? ' dashed' : '';
    line.className = `guide ${axis}${dashed}`;
    line.setAttribute('aria-hidden', 'true');
    const [x, y] =
      axis === 'x'
        ? [view.getX(at), view.getY(from)]
        : [view.getX(from), view.getY(at)];
    const length = `${(to - from) * view.zoom}px`;
    Object.assign(line.style, { left: `${x}px`, top: `${y}px` });
    line.style[axis === 'x' ? 'height' : 'width'] = length;
    view.main.append(line);
  }
}

/** The steps a dragged one may align with: not moving and, if asked, in view. */
function getTargets(
  host: WarWorkflowDesigner,
  rects: ReadonlyMap<string, WorkflowBounds>,
  moving: readonly string[],
): Map<string, WorkflowBounds> {
  const view = host.options.guideViewportOnly
    ? getProjection(host.renderRoot)
    : undefined;
  const isSeen = (box: WorkflowBounds) =>
    !view ||
    (view.getX(box.x + box.width) > 0 &&
      view.getX(box.x) < view.main.clientWidth &&
      view.getY(box.y + box.height) > 0 &&
      view.getY(box.y) < view.main.clientHeight);
  return new Map(
    [...rects].filter(([id, box]) => !moving.includes(id) && isSeen(box)),
  );
}

/** Follows the drag of the steps `ids`, of which `id` is under the pointer. */
export function createSnapper(
  host: WarWorkflowDesigner,
  rects: ReadonlyMap<string, WorkflowBounds>,
  ids: readonly string[],
  id: string,
): Snapper {
  const start = rects.get(id);
  const others = getTargets(host, rects, ids);
  const boxes = ids.flatMap((step) => rects.get(step) ?? []);
  let guides: readonly Guide[] = [];
  return {
    compute(raw, isBypassed) {
      const { options } = host;
      const bypass = isBypassed && options.snapBypassModifier !== 'none';
      const zoom = getProjection(host.renderRoot)?.zoom ?? 1;
      const snapped =
        !start || bypass
          ? { by: raw, guides: [] }
          : computeSnapped(start, raw, others, options, zoom);
      const by = computeClamped(boxes, options.bounds, snapped.by);
      // A line the bounds pulled the step away from is not shown.
      guides =
        by.x === snapped.by.x && by.y === snapped.by.y ? snapped.guides : [];
      renderGuides(host, guides);
      return by;
    },
    getAligned() {
      const guide = guides.find((item) => item.isCenter) ?? guides[0];
      const step = host.flow.steps.find((item) => item.id === guide?.id);
      if (!guide || !step) return undefined;
      const name = getStepName(step, host.types, host.getText);
      const key = guide.isCenter
        ? 'workflowAlignedCenter'
        : 'workflowAlignedEdge';
      return host.getText(key, { name });
    },
    close: () => renderGuides(host, []),
  };
}
