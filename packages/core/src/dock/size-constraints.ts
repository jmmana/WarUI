/**
 * Size units and min/max constraints in the model (DOCK-A01-F08, issue #288).
 *
 * Framework-free and DOM-free. Children of a split node may carry:
 * - `size: { value, unit }` with unit `'fr'` (proportion, value > 0) or `'px'`
 *   (fixed, value >= 0). Default: `{ value: 1, unit: 'fr' }`;
 * - `minSize` / `maxSize` in px (>= 0, minSize <= maxSize);
 * - `collapsed: true`. A collapsed child occupies 0 px and keeps its `size`,
 *   so expanding restores the exact pre-collapse size.
 *
 * These are unknown properties for the F01-F03 layout model and are preserved
 * by it. The F02 `sizes` fractions are independent; when children declare
 * `size`, `resolveSplitSizes` is the source of truth for rendered pixels.
 *
 * Constraint resolution:
 * 1. px children take their value clamped to [minSize, maxSize]. They are
 *    never grown or shrunk by the container.
 * 2. fr children share the remaining space by weight (CSS-flex style): any
 *    child that violates a constraint is frozen at it and the rest are
 *    redistributed, repeating until stable. Where min and max cannot all
 *    hold, minSize wins.
 * 3. Space left over (everything capped by maxSize, or only px children)
 *    stays empty.
 * 4. Overflow: if the result is wider than the container, `overflow` is true.
 *    Strategy 'scroll' (default) keeps every size, so minSize is honoured and
 *    the host scrolls (`contentSize` is the scrollable width). Strategy
 *    'shrink' scales all sizes proportionally to fit the container, which can
 *    go below minSize.
 * 5. Every child collapsed: all sizes are 0 and `allCollapsed` is true.
 */
import { DockLayoutError, type DockNode } from './document-area.js';

export type SizeUnit = 'fr' | 'px';

export interface SizeValue {
  value: number;
  unit: SizeUnit;
}

export interface SizeSpec {
  size: SizeValue;
  minSize?: number | undefined;
  maxSize?: number | undefined;
  collapsed: boolean;
}

export type OverflowStrategy = 'scroll' | 'shrink';

export interface ResolveSizesOptions {
  overflow?: OverflowStrategy;
}

export interface ResolvedSizes {
  /** Pixel size per child, in child order. */
  sizes: number[];
  /** True when the constraints do not fit in the container. */
  overflow: boolean;
  /** Total width the children need; larger than the container on scroll. */
  contentSize: number;
  allCollapsed: boolean;
}

export interface SizeIssue {
  code: 'invalid-size' | 'invalid-constraint' | 'min-greater-than-max';
  nodeId: string | undefined;
  message: string;
}

const DEFAULT_SIZE: SizeValue = { value: 1, unit: 'fr' };
const EPSILON = 1e-9;

function isBound(value: unknown): boolean {
  return value === undefined || (typeof value === 'number' && Number.isFinite(value) && value >= 0);
}

/** Validates the size properties of every child of a split node. */
export function validateSizeConstraints(split: DockNode): SizeIssue[] {
  const issues: SizeIssue[] = [];
  (split.children ?? []).forEach((child, index) => {
    const nodeId = child.id;
    const where = nodeId ?? `child ${index}`;
    const size = child.size;
    if (size !== undefined) {
      const s = size as { unit?: unknown; value?: unknown } | null;
      const valid =
        typeof size === 'object' &&
        s !== null &&
        (s.unit === 'fr' || s.unit === 'px') &&
        typeof s.value === 'number' &&
        Number.isFinite(s.value) &&
        (s.unit === 'fr' ? s.value > 0 : s.value >= 0);
      if (!valid) {
        issues.push({
          code: 'invalid-size',
          nodeId,
          message: `${where}: size must be { value, unit } with unit "fr" (value > 0) or "px" (value >= 0).`,
        });
      }
    }
    if (!isBound(child.minSize) || !isBound(child.maxSize)) {
      issues.push({
        code: 'invalid-constraint',
        nodeId,
        message: `${where}: minSize and maxSize must be numbers >= 0.`,
      });
    } else if (
      typeof child.minSize === 'number' &&
      typeof child.maxSize === 'number' &&
      child.minSize > child.maxSize
    ) {
      issues.push({
        code: 'min-greater-than-max',
        nodeId,
        message: `${where}: minSize (${child.minSize}) is greater than maxSize (${child.maxSize}).`,
      });
    }
    if (child.collapsed !== undefined && typeof child.collapsed !== 'boolean') {
      issues.push({
        code: 'invalid-constraint',
        nodeId,
        message: `${where}: collapsed must be a boolean.`,
      });
    }
  });
  return issues;
}

function readSpec(child: DockNode): SizeSpec {
  const size = (child.size as SizeValue | undefined) ?? DEFAULT_SIZE;
  return {
    size: { value: size.value, unit: size.unit },
    minSize: child.minSize as number | undefined,
    maxSize: child.maxSize as number | undefined,
    collapsed: child.collapsed === true,
  };
}

/** Resolves the pixel sizes of the children of a split node. Throws on invalid constraints. */
export function resolveSplitSizes(
  split: DockNode,
  containerPx: number,
  options: ResolveSizesOptions = {},
): ResolvedSizes {
  if (split.type !== 'split') {
    throw new DockLayoutError('resolveSplitSizes needs a split node.');
  }
  const issues = validateSizeConstraints(split);
  if (issues.length > 0) {
    throw new DockLayoutError(issues.map((issue) => issue.message).join(' '));
  }
  return resolveSizes((split.children ?? []).map(readSpec), containerPx, options);
}

/** Pure constraint solver over already validated size specs. */
export function resolveSizes(
  specs: readonly SizeSpec[],
  containerPx: number,
  options: ResolveSizesOptions = {},
): ResolvedSizes {
  if (!Number.isFinite(containerPx) || containerPx < 0) {
    throw new DockLayoutError('containerPx must be a finite number >= 0.');
  }
  const strategy = options.overflow ?? 'scroll';
  let sizes = specs.map(() => 0);
  const clamp = (spec: SizeSpec, value: number): number =>
    Math.max(spec.minSize ?? 0, Math.min(value, spec.maxSize ?? Number.POSITIVE_INFINITY));

  let fixed = 0;
  const flex: number[] = [];
  let activeCount = 0;
  specs.forEach((spec, index) => {
    if (spec.collapsed) return;
    activeCount += 1;
    if (spec.size.unit === 'px') {
      const value = clamp(spec, spec.size.value);
      sizes[index] = value;
      fixed += value;
    } else {
      flex.push(index);
    }
  });

  const free = Math.max(0, containerPx - fixed);
  let open = flex;
  let frozenSum = 0;
  while (open.length > 0) {
    const space = Math.max(0, free - frozenSum);
    const weight = open.reduce((sum, i) => sum + (specs[i]?.size.value ?? 0), 0);
    const rows = open.map((i) => {
      const spec = specs[i] as SizeSpec;
      const target = (space * spec.size.value) / weight;
      return { i, target, value: clamp(spec, target) };
    });
    const violation = rows.reduce((sum, r) => sum + r.value - r.target, 0);
    const violators = rows.filter((r) => Math.abs(r.value - r.target) > EPSILON);
    const freeze =
      violation > EPSILON
        ? violators.filter((r) => r.value > r.target)
        : violation < -EPSILON
          ? violators.filter((r) => r.value < r.target)
          : violators;
    if (freeze.length === 0) {
      for (const r of rows) sizes[r.i] = r.value;
      break;
    }
    for (const r of freeze) {
      sizes[r.i] = r.value;
      frozenSum += r.value;
    }
    open = open.filter((i) => !freeze.some((r) => r.i === i));
  }

  let total = sizes.reduce((a, b) => a + b, 0);
  const overflow = total > containerPx + 1e-6;
  if (overflow && strategy === 'shrink') {
    const factor = containerPx / total;
    sizes = sizes.map((s) => s * factor);
    total = containerPx;
  }
  return {
    sizes,
    overflow,
    contentSize: total,
    allCollapsed: specs.length > 0 && activeCount === 0,
  };
}

function setCollapsed(root: DockNode, nodeId: string, collapsed: boolean): DockNode {
  let found = false;
  const visit = (node: DockNode, parent: DockNode | undefined): DockNode => {
    if (node.id === nodeId) {
      found = true;
      if (parent?.type !== 'split') {
        throw new DockLayoutError(`Node "${nodeId}" is not a child of a split.`);
      }
      if ((node.collapsed === true) === collapsed) return node;
      const next: DockNode = { ...node };
      if (collapsed) next.collapsed = true;
      else delete next.collapsed;
      return next;
    }
    if (!node.children) return node;
    let changed = false;
    const children = node.children.map((child) => {
      const mapped = visit(child, node);
      if (mapped !== child) changed = true;
      return mapped;
    });
    return changed ? { ...node, children } : node;
  };
  const next = visit(root, undefined);
  if (!found) throw new DockLayoutError(`No node with id "${nodeId}".`);
  return next;
}

/**
 * Collapses a child of a split: stores `collapsed: true` and keeps `size`.
 * Returns a new root, or the same root when already collapsed.
 */
export function collapseNode(root: DockNode, nodeId: string): DockNode {
  return setCollapsed(root, nodeId, true);
}

/**
 * Expands a collapsed child: removes `collapsed`, restoring the exact stored
 * size. Returns the same root when the node was not collapsed.
 */
export function expandNode(root: DockNode, nodeId: string): DockNode {
  return setCollapsed(root, nodeId, false);
}