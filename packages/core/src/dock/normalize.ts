import { normalizeSizes } from './sizes.js';
import {
  DOCK_LAYOUT_VERSION,
  DockLayoutError,
  type DockLayout,
  type DockNode,
  type DockOrientation,
  type DockPane,
  type DockSplitNode,
  type DockTabsNode,
  type DockWarning,
  type DockWarningCode,
} from './types.js';

type Json = Record<string, unknown>;

interface Context {
  warnings: DockWarning[];
  nodeIds: Set<string>;
  paneIds: Set<string>;
  pending: DockNode[];
}

export interface NormalizeResult {
  layout: DockLayout;
  warnings: DockWarning[];
}

function isPlainObject(value: unknown): value is Json {
  if (typeof value !== 'object' || value === null) return false;
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * Deep-copies JSON data. Functions, symbols, class instances and cycles are
 * rejected; undefined properties are dropped and non-finite numbers become
 * null, exactly like JSON.stringify.
 */
export function cloneJson(
  value: unknown,
  path = 'layout',
  ancestors: Set<object> = new Set(),
): unknown {
  switch (typeof value) {
    case 'string':
    case 'boolean':
      return value;
    case 'number':
      return Number.isFinite(value) ? value : null;
    case 'undefined':
      return undefined;
    case 'object':
      break;
    default:
      throw new DockLayoutError(
        'not-serializable',
        `${path} must be plain JSON data (found ${typeof value}).`,
      );
  }
  if (value === null) return null;
  if (ancestors.has(value)) {
    throw new DockLayoutError('not-serializable', `${path} is a cycle.`);
  }
  ancestors.add(value);
  try {
    if (Array.isArray(value)) {
      return value.map((item: unknown, index) => {
        const copy = cloneJson(item, `${path}[${index}]`, ancestors);
        return copy === undefined ? null : copy;
      });
    }
    if (!isPlainObject(value)) {
      throw new DockLayoutError(
        'not-serializable',
        `${path} must be a plain object, not a class instance.`,
      );
    }
    const out: Json = {};
    for (const [key, item] of Object.entries(value)) {
      const copy = cloneJson(item, `${path}.${key}`, ancestors);
      if (copy !== undefined) {
        Object.defineProperty(out, key, {
          value: copy,
          enumerable: true,
          writable: true,
          configurable: true,
        });
      }
    }
    return out;
  } finally {
    ancestors.delete(value);
  }
}

function warn(
  ctx: Context,
  code: DockWarningCode,
  path: string,
  message: string,
): void {
  ctx.warnings.push({ code, path, message });
}

function registerId(
  node: DockNode,
  rawId: unknown,
  path: string,
  ctx: Context,
): void {
  if (rawId === undefined) {
    ctx.pending.push(node);
    return;
  }
  if (typeof rawId !== 'string' || rawId === '') {
    throw new DockLayoutError(
      'invalid-id',
      `${path}.id must be a non-empty string.`,
    );
  }
  if (ctx.nodeIds.has(rawId)) {
    throw new DockLayoutError(
      'duplicate-node-id',
      `${path}.id "${rawId}" is used by more than one node.`,
    );
  }
  ctx.nodeIds.add(rawId);
  node.id = rawId;
}

function normalizeSplit(raw: Json, path: string, ctx: Context): DockSplitNode {
  let orientation: DockOrientation = 'horizontal';
  if (raw.orientation === 'vertical') orientation = 'vertical';
  else if (raw.orientation !== undefined && raw.orientation !== 'horizontal') {
    warn(
      ctx,
      'invalid-orientation',
      `${path}.orientation`,
      'Orientation must be "horizontal" or "vertical"; using "horizontal".',
    );
  }
  const node: DockSplitNode = {
    ...raw,
    type: 'split',
    id: '',
    orientation,
    children: [],
    sizes: [],
  };
  registerId(node, raw.id, path, ctx);

  const rawChildren: unknown = raw.children ?? [];
  if (!Array.isArray(rawChildren)) {
    throw new DockLayoutError(
      'invalid-children',
      `${path}.children must be an array.`,
    );
  }
  node.children = rawChildren.map((child: unknown, index) =>
    normalizeNode(child, `${path}.children[${index}]`, ctx),
  );
  const count = node.children.length;

  const rawSizes: unknown[] = Array.isArray(raw.sizes) ? raw.sizes : [];
  if (raw.sizes !== undefined && rawSizes.length !== count) {
    warn(
      ctx,
      'sizes-length-mismatch',
      `${path}.sizes`,
      `Expected ${count} sizes but found ${rawSizes.length}; using equal sizes.`,
    );
  } else if (rawSizes.some((v) => typeof v !== 'number' || !(v > 0))) {
    warn(
      ctx,
      'sizes-clamped',
      `${path}.sizes`,
      'Zero, negative or invalid sizes were clamped to the minimum.',
    );
  }
  node.sizes = normalizeSizes(rawSizes, count);

  if (count === 1) {
    warn(
      ctx,
      'single-child-split',
      path,
      'A split with a single child is allowed but usually redundant.',
    );
  }
  return node;
}

function normalizeTabs(raw: Json, path: string, ctx: Context): DockTabsNode {
  const node: DockTabsNode = {
    ...raw,
    type: 'tabs',
    id: '',
    panes: [],
    activePaneId: null,
  };
  registerId(node, raw.id, path, ctx);

  const rawPanes: unknown = raw.panes ?? [];
  if (!Array.isArray(rawPanes)) {
    throw new DockLayoutError('invalid-panes', `${path}.panes must be an array.`);
  }
  const seen = new Set<string>();
  const panes: DockPane[] = [];
  rawPanes.forEach((pane: unknown, index) => {
    const panePath = `${path}.panes[${index}]`;
    if (!isPlainObject(pane) || typeof pane.id !== 'string' || pane.id === '') {
      throw new DockLayoutError(
        'invalid-pane',
        `${panePath} must be an object with a non-empty string id.`,
      );
    }
    const id = pane.id;
    if (seen.has(id)) {
      warn(ctx, 'duplicate-pane', panePath, `Duplicate pane "${id}" removed.`);
      return;
    }
    if (ctx.paneIds.has(id)) {
      throw new DockLayoutError(
        'duplicate-pane-id',
        `${panePath}.id "${id}" is used in more than one tab group.`,
      );
    }
    seen.add(id);
    ctx.paneIds.add(id);
    panes.push({
      ...pane,
      id,
      title: typeof pane.title === 'string' ? pane.title : id,
    });
  });
  node.panes = panes;

  const requested = raw.activePaneId;
  if (typeof requested === 'string' && seen.has(requested)) {
    node.activePaneId = requested;
  } else {
    node.activePaneId = panes[0]?.id ?? null;
    if (requested !== undefined && requested !== null) {
      warn(
        ctx,
        'active-pane-missing',
        `${path}.activePaneId`,
        'The active pane is not in this group; the first pane was activated.',
      );
    }
  }
  return node;
}

function normalizeNode(raw: unknown, path: string, ctx: Context): DockNode {
  if (!isPlainObject(raw)) {
    throw new DockLayoutError('invalid-node', `${path} must be an object.`);
  }
  if (raw.type === 'split') return normalizeSplit(raw, path, ctx);
  if (raw.type === 'tabs') return normalizeTabs(raw, path, ctx);
  throw new DockLayoutError(
    'unknown-node-type',
    `${path}.type must be "split" or "tabs".`,
  );
}

/**
 * Validates and normalizes a layout. Fatal problems throw DockLayoutError;
 * recoverable ones are repaired and reported as warnings. Unknown properties
 * are preserved. Missing node ids are generated in document order.
 */
export function normalizeLayout(input: unknown): NormalizeResult {
  const cloned = cloneJson(input);
  if (!isPlainObject(cloned)) {
    throw new DockLayoutError('invalid-layout', 'Layout must be a JSON object.');
  }
  const version = cloned.version ?? DOCK_LAYOUT_VERSION;
  if (version !== DOCK_LAYOUT_VERSION) {
    throw new DockLayoutError(
      'unsupported-version',
      `Unsupported layout version ${String(version)}; expected ${DOCK_LAYOUT_VERSION}.`,
    );
  }
  const ctx: Context = {
    warnings: [],
    nodeIds: new Set(),
    paneIds: new Set(),
    pending: [],
  };
  const root = normalizeNode(
    cloned.root ?? { type: 'split', children: [] },
    'root',
    ctx,
  );
  let counter = 0;
  for (const node of ctx.pending) {
    let id: string;
    do {
      counter += 1;
      id = `${node.type}-${counter}`;
    } while (ctx.nodeIds.has(id));
    ctx.nodeIds.add(id);
    node.id = id;
  }
  return {
    layout: { ...cloned, version: DOCK_LAYOUT_VERSION, root },
    warnings: ctx.warnings,
  };
}