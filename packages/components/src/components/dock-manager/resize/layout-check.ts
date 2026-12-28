import {
  validateDockLayout,
  type DockValidationIssue,
} from '@warlockcode/warui-core/dock/validate';
import {
  formatValue,
  parseShape,
  type Add,
  type Node,
} from './layout-shape.js';
import { parseLimit } from './units.js';

const SIZES = ['size', 'minSize', 'maxSize'] as const;
const CHOICES: Record<string, readonly string[]> = {
  orientation: ['horizontal', 'vertical'],
  resizeMode: ['live', 'ghost'],
  resizePolicy: ['proportional', 'priority', 'first', 'last'],
  overflowMode: ['stop', 'push'],
  minOverflow: ['scroll', 'clip'],
  snapIncrementOrigin: ['start', 'end'],
};

const KNOWN = new Set([
  ...SIZES,
  ...Object.keys(CHOICES),
  'type',
  'id',
  'title',
  'sizes',
  'children',
  'panes',
  'activePaneId',
  'splitters',
  'fixed',
  'resizable',
  'resizePriority',
  'collapsible',
  'collapsedSize',
  'collapseThreshold',
  'collapsed',
  'snapPoints',
  'snapThreshold',
  'snapIncrement',
  'restoreOnReverse',
  'position',
]);

export interface CheckOptions {
  /** Unknown properties are errors instead of warnings. */
  strict?: boolean;
}

/** Reports the sizes and choices of one node that cannot be read. */
function handleNodeCheck(node: Node, path: string, add: Add): void {
  for (const name of SIZES) {
    const value = node[name];
    if (value !== undefined && parseLimit(value, 1) === null)
      add(
        'invalid-size',
        `${path}.${name}`,
        `${formatValue(value)} is not a number, px or %`,
      );
  }
  for (const [name, allowed] of Object.entries(CHOICES)) {
    const value = node[name];
    if (
      value !== undefined &&
      (typeof value !== 'string' || !allowed.includes(value))
    )
      add(
        'invalid-option',
        `${path}.${name}`,
        `Use one of: ${allowed.join(', ')}`,
      );
  }
  for (const name of Object.keys(node))
    if (!KNOWN.has(name))
      add('unknown-property', `${path}.${name}`, `Unknown property "${name}"`);
  node.children?.forEach((child, i) =>
    handleNodeCheck(child, `${path}.children[${i}]`, add),
  );
}

/**
 * Every fault of a layout with its path, code and message. Never throws; a
 * circular layout is reported too.
 */
export function getLayoutErrors(
  config: unknown,
  options: CheckOptions = {},
): DockValidationIssue[] {
  const errors: DockValidationIssue[] = [];
  const add: Add = (code, path, message) => {
    const isWarning = code === 'unknown-property' && !options.strict;
    const severity = isWarning ? 'warning' : 'error';
    errors.push({ code, path, message, severity });
  };
  try {
    JSON.stringify(config, (_, value: unknown) =>
      typeof value === 'bigint' ? String(value) : value,
    );
  } catch {
    add('circular', '$', 'The layout refers to itself');
    return errors;
  }
  const { version, root } = (config ?? {}) as {
    version?: unknown;
    root?: unknown;
  };
  if (version !== undefined && version !== 1)
    add(
      'unsupported-version',
      '$.version',
      `Schema version ${formatValue(version)} is not 1`,
    );
  const safe = root ? parseShape(root, '$.root', add) : undefined;
  const checked = validateDockLayout({ root: safe } as never).errors;
  errors.push(
    ...checked.map((issue) => ({ ...issue, path: `$.${issue.path}` })),
  );
  if (safe) handleNodeCheck(safe, '$.root', add);
  return errors;
}

/** Sends `war-layout-error` when the layout the app assigned has faults. */
export function emitLayoutErrors(host: HTMLElement, layout: unknown): void {
  if (!layout) return;
  const errors = getLayoutErrors(layout).filter(
    (issue) => issue.severity === 'error',
  );
  if (errors.length)
    host.dispatchEvent(
      new CustomEvent('war-layout-error', {
        bubbles: true,
        composed: true,
        detail: { errors },
      }),
    );
}
