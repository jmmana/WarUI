import { DockLayoutError } from './document-area.js';

export interface PaneConstraint {
  min?: number;
  max?: number;
  /** Fixed panes never change size when a splitter is dragged. */
  fixed?: boolean;
  resizable?: boolean;
  collapsible?: boolean;
  collapsedSize?: number;
  /** Auto-collapse when dragged below this size. */
  collapseThreshold?: number;
}


export const EPS = 1e-9;


export function weightsToSizes(weights: number[]): number[] {
  const total = weights.reduce((a, b) => a + Math.max(0, b), 0);
  if (total <= 0) return weights.map(() => 1 / weights.length);
  return weights.map((w) => Math.max(0, w) / total);
}


function lock(c: PaneConstraint | undefined): boolean {
  return !!c && (c.fixed === true || c.resizable === false);
}


/**
 * Moves the splitter after pane `index` by `delta` (positive = towards the
 * end). The two panes around it change; with `overflow: 'push'` further
 * panes give up space once the neighbour reached its minimum.
 */
export function dragSplitter(
  sizes: number[],
  index: number,
  delta: number,
  constraints: PaneConstraint[] = [],
  options: { overflow?: 'stop' | 'push' } = {},
): number[] {
  if (index < 0 || index >= sizes.length - 1) {
    throw new DockLayoutError(`No splitter after pane ${index}`);
  }
  const out = [...sizes];
  if (delta === 0) return out;
  const forward = delta > 0;
  const growIdx = forward ? index : index + 1;
  const shrinkIdx: number[] = [];
  if (forward) {
    for (let j = index + 1; j < sizes.length; j++) shrinkIdx.push(j);
  } else {
    for (let j = index; j >= 0; j--) shrinkIdx.push(j);
  }
  const shrinkers =
    options.overflow === 'push' ? shrinkIdx : shrinkIdx.slice(0, 1);
  if (lock(constraints[growIdx])) return out;
  const roomGrow =
    (constraints[growIdx]?.max ?? Infinity) - (out[growIdx] as number);
  const room = (j: number): number =>
    lock(constraints[j])
      ? 0
      : Math.max(0, (out[j] as number) - (constraints[j]?.min ?? 0));
  const roomShrink = shrinkers.reduce((sum, j) => sum + room(j), 0);
  let amount = Math.min(Math.abs(delta), Math.max(0, roomGrow), roomShrink);
  if (amount < EPS) return out;
  out[growIdx] = (out[growIdx] as number) + amount;
  for (const j of shrinkers) {
    const take = Math.min(amount, room(j));
    out[j] = (out[j] as number) - take;
    amount -= take;
    if (amount < EPS) break;
  }
  return out;
}


export function clampSizes(
  sizes: number[],
  constraints: PaneConstraint[] = [],
): number[] {
  const out = sizes.map((s, i) =>
    Math.min(
      constraints[i]?.max ?? Infinity,
      Math.max(constraints[i]?.min ?? 0, s),
    ),
  );
  const total = out.reduce((a, b) => a + b, 0);
  return total > 0 ? out.map((s) => s / total) : out;
}
