import { type DockNode, DockLayoutError, type DockPane } from './document-area.js';
import type { LayoutWarning, DockLayout } from './layout-types.js';

export const SIZE_TOLERANCE = 0.0001;

export const MIN_SIZE = 0.05;


function assertNode(value: unknown): asserts value is DockNode {
  if (
    typeof value !== 'object' ||
    value === null ||
    typeof (value as DockNode).type !== 'string'
  ) {
    throw new DockLayoutError('Every layout node needs a string "type".');
  }
}


function assertPane(value: unknown): asserts value is DockPane {
  if (
    typeof value !== 'object' ||
    value === null ||
    typeof (value as DockPane).id !== 'string'
  ) {
    throw new DockLayoutError('Every pane needs a string "id".');
  }
}


function isSizeArray(value: unknown, count: number): value is number[] {
  return (
    Array.isArray(value) &&
    value.length === count &&
    value.every((v) => typeof v === 'number' && Number.isFinite(v))
  );
}


/**
 * Normalizes split sizes: a missing or mismatching array falls back to equal
 * distribution (`mismatch` is true when something was provided), values below
 * the minimum are clamped, and the result is rescaled to sum to 1.
 */
export function normalizeSizes(
  input: unknown,
  count: number,
  minSize = MIN_SIZE,
): { sizes: number[]; mismatch: boolean } {
  if (!isSizeArray(input, count)) {
    return {
      sizes: Array.from({ length: count }, () => 1 / count),
      mismatch: input !== undefined,
    };
  }
  const min = Math.min(minSize, 1 / count);
  const clamped = input.map((v) => Math.max(v, min));
  const sum = clamped.reduce((a, b) => a + b, 0);
  return { sizes: clamped.map((v) => v / sum), mismatch: false };
}


/** Normalizes a split node: orientation, sizes and the single-child warning. */
function normalizeSplitFields(
  node: DockNode,
  out: DockNode,
  warnings: LayoutWarning[],
  minSize: number,
): void {
  const count = out.children?.length ?? 0;
  if (out.orientation !== 'horizontal' && out.orientation !== 'vertical') {
    if (out.orientation !== undefined) {
      warnings.push({
        code: 'invalid-orientation',
        nodeId: node.id,
        message: 'Invalid orientation; using "horizontal".',
      });
    }
    out.orientation = 'horizontal';
  }
  const result = normalizeSizes(node.sizes, count, minSize);
  if (result.mismatch) {
    warnings.push({
      code: 'sizes-mismatch',
      nodeId: node.id,
      message: 'Invalid sizes; using equal distribution.',
    });
  }
  out.sizes = result.sizes;
  if (count === 1) {
    warnings.push({
      code: 'single-child-split',
      nodeId: node.id,
      message: 'A split with a single child is allowed but redundant.',
    });
  }
}

/** Keeps the first of each pane id, warning about the duplicates. */
function dedupePanes(
  node: DockNode,
  warnings: LayoutWarning[],
): { panes: DockPane[]; seen: Set<string> } {
  const seen = new Set<string>();
  const panes: DockPane[] = [];
  for (const pane of Array.isArray(node.panes) ? node.panes : []) {
    assertPane(pane);
    if (seen.has(pane.id)) {
      warnings.push({
        code: 'duplicate-pane',
        nodeId: node.id,
        message: `Duplicate pane "${pane.id}" removed.`,
      });
      continue;
    }
    seen.add(pane.id);
    panes.push(pane);
  }
  return { panes, seen };
}

/** Normalizes a tab group node: unique panes and a valid active pane. */
function normalizePaneGroupFields(
  node: DockNode,
  out: DockNode,
  warnings: LayoutWarning[],
): void {
  const { panes, seen } = dedupePanes(node, warnings);
  out.panes = panes;
  const wanted = node.activePaneId;
  if (panes.length === 0) {
    out.activePaneId = null;
  } else if (typeof wanted === 'string' && seen.has(wanted)) {
    out.activePaneId = wanted;
  } else {
    if (wanted !== undefined && wanted !== null) {
      warnings.push({
        code: 'invalid-active-pane',
        nodeId: node.id,
        message: `activePaneId "${String(wanted)}" is not in the group; activating the first pane.`,
      });
    }
    out.activePaneId = panes[0]?.id ?? null;
  }
}

function normalizeNode(
  node: unknown,
  warnings: LayoutWarning[],
  minSize: number,
): DockNode {
  assertNode(node);
  const out: DockNode = { ...node };
  if (Array.isArray(node.children)) {
    out.children = node.children.map((child) =>
      normalizeNode(child, warnings, minSize),
    );
  } else if (node.type === 'split') {
    out.children = [];
  }
  if (node.type === 'split') normalizeSplitFields(node, out, warnings, minSize);
  if (
    Array.isArray(node.panes) ||
    node.type === 'tabs' ||
    node.type === 'documentArea'
  )
    normalizePaneGroupFields(node, out, warnings);
  return out;
}


/** Validates and normalizes a layout without mutating the input. */
export function normalizeLayout(
  layout: DockLayout,
  minSize = MIN_SIZE,
): { layout: DockLayout; warnings: LayoutWarning[] } {
  if (
    typeof layout !== 'object' ||
    layout === null ||
    typeof layout.root !== 'object' ||
    layout.root === null
  ) {
    throw new DockLayoutError('A layout needs a root node.');
  }
  const warnings: LayoutWarning[] = [];
  return {
    layout: { ...layout, root: normalizeNode(layout.root, warnings, minSize) },
    warnings,
  };
}
