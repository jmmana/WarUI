/** Validation reports and auto-repair (DOCK-A01-F15, F16; #288). */
import type { DockNode } from './document-area.js';
import type { DockLayout } from './layout.js';
import { SIZE_TOLERANCE } from './layout.js';
import { clone } from './tree.js';

export interface DockValidationIssue {
  code: string;
  path: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface DockValidationReport {
  valid: boolean;
  errors: DockValidationIssue[];
  warnings: DockValidationIssue[];
}

export interface ValidateOptions {
  mode?: 'strict' | 'lenient';
  customValidators?: ((layout: DockLayout) => DockValidationIssue[])[];
}

const TYPES = ['split', 'tabs', 'documentArea'];

export function validateDockLayout(
  snapshot: unknown,
  options: ValidateOptions = {},
): DockValidationReport {
  const issues: DockValidationIssue[] = [];
  const add = (
    code: string,
    path: string,
    message: string,
    severity: 'error' | 'warning',
  ): void => {
    issues.push({ code, path, message, severity });
  };
  const ids = new Set<string>();

  const check = (node: unknown, path: string): void => {
    if (!node || typeof node !== 'object') {
      add('invalid-node', path, 'Node must be an object', 'error');
      return;
    }
    const n = node as DockNode;
    if (typeof n.type !== 'string' || !TYPES.includes(n.type)) {
      add(
        'unknown-type',
        path,
        `Unknown node type "${String(n.type)}"`,
        'error',
      );
    }
    if (n.id !== undefined) {
      if (ids.has(n.id))
        add('duplicate-id', path, `Duplicate id "${n.id}"`, 'error');
      ids.add(n.id);
    }
    if (n.type === 'split') {
      const kids = n.children ?? [];
      if (kids.length === 1)
        add('single-child-split', path, 'Split has a single child', 'warning');
      const sizes = n['sizes'] as number[] | undefined;
      if (sizes) {
        if (sizes.length !== kids.length)
          add(
            'sizes-mismatch',
            path,
            'sizes length differs from children',
            'error',
          );
        else if (
          Math.abs(sizes.reduce((a, b) => a + b, 0) - 1) > SIZE_TOLERANCE
        ) {
          add('sizes-sum', path, 'sizes do not sum to 1', 'warning');
        }
      }
      kids.forEach((c, i) => check(c, `${path}.children[${i}]`));
    } else if (n.panes) {
      const seen = new Set<string>();
      n.panes.forEach((p, i) => {
        if (seen.has(p.id))
          add(
            'duplicate-pane',
            `${path}.panes[${i}]`,
            `Duplicate pane "${p.id}"`,
            'error',
          );
        seen.add(p.id);
      });
      if (n.activePaneId != null && !seen.has(n.activePaneId)) {
        add(
          'invalid-active-pane',
          path,
          'activePaneId is not in the group',
          'error',
        );
      }
    }
  };
  const root = (snapshot as DockLayout | undefined)?.root;
  if (!root) add('missing-root', 'root', 'Layout needs a root node', 'error');
  else check(root, 'root');
  if (snapshot && root) {
    for (const v of options.customValidators ?? [])
      issues.push(...v(snapshot as DockLayout));
  }
  const lenient = options.mode === 'lenient';
  const demote = (i: DockValidationIssue): DockValidationIssue =>
    lenient && i.severity === 'error' && i.code !== 'missing-root'
      ? { ...i, severity: 'warning' }
      : i;
  const all = issues.map(demote);
  const errors = all.filter((i) => i.severity === 'error');
  return {
    valid: errors.length === 0,
    errors,
    warnings: all.filter((i) => i.severity === 'warning'),
  };
}

export interface NormalizationResult {
  layout: DockLayout;
  changes: { code: string; path: string; message: string }[];
}

/** Repairs what can be repaired without losing panes. */
export function repairLayout(snapshot: DockLayout): NormalizationResult {
  const layout = clone(snapshot);
  const changes: NormalizationResult['changes'] = [];
  const fix = (
    n: DockNode,
    path: string,
    parent?: DockNode,
  ): DockNode | undefined => {
    if (n.type === 'split') {
      const kids = (n.children ?? [])
        .map((c, i) => fix(c, `${path}.children[${i}]`, n))
        .filter((c): c is DockNode => !!c);
      if (kids.length === 0) {
        changes.push({
          code: 'removed-empty-split',
          path,
          message: 'Removed empty split',
        });
        return undefined;
      }
      if (kids.length === 1 && parent) {
        changes.push({
          code: 'collapsed-single-child',
          path,
          message: 'Replaced single-child split by its child',
        });
        return kids[0];
      }
      n.children = kids;
      const sizes = n['sizes'] as number[] | undefined;
      const sum = sizes?.reduce((a, b) => a + b, 0) ?? 0;
      if (
        !sizes ||
        sizes.length !== kids.length ||
        sum <= 0 ||
        sizes.some((s) => s <= 0)
      ) {
        n['sizes'] = kids.map(() => 1 / kids.length);
        changes.push({
          code: 'reset-sizes',
          path,
          message: 'Reset sizes to equal shares',
        });
      } else if (Math.abs(sum - 1) > SIZE_TOLERANCE) {
        n['sizes'] = sizes.map((s) => s / sum);
        changes.push({
          code: 'rescaled-sizes',
          path,
          message: 'Rescaled sizes to sum 1',
        });
      }
    } else if (n.panes) {
      const seen = new Set<string>();
      const unique = n.panes.filter((p) => !seen.has(p.id) && !!seen.add(p.id));
      if (unique.length !== n.panes.length) {
        n.panes = unique;
        changes.push({
          code: 'removed-duplicate-pane',
          path,
          message: 'Removed duplicate panes',
        });
      }
      const active = n.activePaneId ?? null;
      const want = unique.some((p) => p.id === active)
        ? active
        : (unique[0]?.id ?? null);
      if (want !== active) {
        n.activePaneId = want;
        changes.push({
          code: 'fixed-active-pane',
          path,
          message: 'Fixed activePaneId',
        });
      }
    }
    return n;
  };
  const root = fix(layout.root, 'root');
  if (root) layout.root = root;
  return { layout, changes };
}
