/**
 * Layout validation with structured reports (DOCK-A01-F15, issue #288).
 *
 * Framework-free and DOM-free. `validateLayout` never throws.
 *
 * Paths are JSON-pointer-like: dot-separated keys with bracketed array
 * indexes, starting at the snapshot (`''`), e.g. `root.children[1].sizes`.
 * `resolveLayoutPath` resolves a path to the value it points at (or
 * `undefined` when the value is missing, which is the case for "missing"
 * issues).
 *
 * Severity: issues the loader can repair (the normalizer falls back to a
 * default) are warnings in `lenient` mode and errors in `strict` mode.
 * Unrepairable problems are always errors. `single-child-split` is always a
 * warning.
 */
import { isSchemaVersion, SCHEMA_VERSION } from './versioning.js';

export type ValidationSeverity = 'error' | 'warning';
export type ValidationMode = 'strict' | 'lenient';

export const validationIssueCodes = [
  'invalid-type',
  'invalid-schema-version',
  'future-schema-version',
  'missing-root',
  'invalid-node',
  'unknown-node-type',
  'invalid-id',
  'duplicate-id',
  'invalid-children',
  'invalid-orientation',
  'sizes-mismatch',
  'sizes-not-positive',
  'single-child-split',
  'invalid-panes',
  'missing-pane-id',
  'invalid-pane-kind',
  'invalid-active-pane',
  'multiple-document-areas',
  'circular-reference',
  'max-depth-exceeded',
  'custom-validator-failed',
  'internal-error',
] as const;

export type ValidationIssueCode = (typeof validationIssueCodes)[number];

export interface ValidationIssue {
  code: string;
  path: string;
  message: string;
  severity: ValidationSeverity;
}

export interface CustomValidationIssue {
  code: string;
  path: string;
  message: string;
  /** Default: 'error'. */
  severity?: ValidationSeverity | undefined;
}

/**
 * Runs after the built-in checks and may only add issues. It receives the
 * snapshot, must not mutate it, and is skipped when the snapshot is not
 * safely traversable (invalid type, missing root, cycles, too deep).
 */
export type CustomValidator = (
  snapshot: unknown,
) => CustomValidationIssue[] | undefined;

export interface ValidationOptions {
  /** Default: 'lenient'. */
  validationMode?: ValidationMode | undefined;
  customValidators?: readonly CustomValidator[] | undefined;
  /** Maximum number of reported issues. Default: 1000. */
  maxIssues?: number | undefined;
}

export interface ValidationReport {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  /** True when issues were dropped because of maxIssues. */
  truncated: boolean;
}

export const MAX_DEPTH = 100;
const DEFAULT_MAX_ISSUES = 1000;
const KNOWN_NODE_TYPES = new Set(['split', 'tabs', 'documentArea']);
const REPAIRABLE = new Set<string>([
  'invalid-orientation',
  'sizes-mismatch',
  'sizes-not-positive',
  'invalid-active-pane',
  'invalid-pane-kind',
  'unknown-node-type',
  'future-schema-version',
]);
const UNSAFE = new Set<string>([
  'invalid-type',
  'missing-root',
  'circular-reference',
  'max-depth-exceeded',
  'internal-error',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function describe(error: unknown): string {
  try {
    return error instanceof Error ? error.message : String(error);
  } catch {
    return 'unknown error';
  }
}

/** Resolves an issue path against a snapshot. Never throws on bad paths. */
export function resolveLayoutPath(snapshot: unknown, path: string): unknown {
  let current = snapshot;
  for (const match of path.matchAll(/[^.[\]]+/g)) {
    if (typeof current !== 'object' || current === null) return undefined;
    current = (current as Record<string, unknown>)[match[0]];
  }
  return current;
}

interface Context {
  report(code: ValidationIssueCode, path: string, message: string): void;
  ids: Set<string>;
  documentAreas: number;
}

function visitNode(
  ctx: Context,
  node: unknown,
  path: string,
  depth: number,
  ancestors: Set<object>,
): void {
  if (!isRecord(node)) {
    ctx.report('invalid-node', path, 'A node must be an object.');
    return;
  }
  if (ancestors.has(node)) {
    ctx.report('circular-reference', path, 'The node is its own ancestor.');
    return;
  }
  if (depth > MAX_DEPTH) {
    ctx.report('max-depth-exceeded', path, `The tree is deeper than ${MAX_DEPTH} levels.`);
    return;
  }

  const type = node.type;
  if (typeof type !== 'string') {
    ctx.report('invalid-node', `${path}.type`, 'A node needs a string "type".');
  } else if (!KNOWN_NODE_TYPES.has(type)) {
    ctx.report('unknown-node-type', `${path}.type`, `Unknown node type "${type}".`);
  }
  if (type === 'documentArea') {
    ctx.documentAreas += 1;
    if (ctx.documentAreas > 1) {
      ctx.report('multiple-document-areas', path, 'Only one document area is allowed.');
    }
  }

  if (node.id !== undefined) {
    const id = node.id;
    if (typeof id !== 'string' || id === '') {
      ctx.report('invalid-id', `${path}.id`, 'An id must be a non-empty string.');
    } else if (ctx.ids.has(id)) {
      ctx.report('duplicate-id', `${path}.id`, `Duplicate id "${id}".`);
    } else {
      ctx.ids.add(id);
    }
  }

  const children = node.children;
  if (children !== undefined) {
    if (!Array.isArray(children)) {
      ctx.report('invalid-children', `${path}.children`, 'children must be an array.');
    } else {
      ancestors.add(node);
      children.forEach((child: unknown, index) =>
        visitNode(ctx, child, `${path}.children[${index}]`, depth + 1, ancestors),
      );
      ancestors.delete(node);
    }
  }

  if (type === 'split') {
    const orientation = node.orientation;
    if (
      orientation !== undefined &&
      orientation !== 'horizontal' &&
      orientation !== 'vertical'
    ) {
      ctx.report(
        'invalid-orientation',
        `${path}.orientation`,
        'orientation must be "horizontal" or "vertical".',
      );
    }
    if (Array.isArray(children)) {
      if (children.length === 1) {
        ctx.report('single-child-split', `${path}.children`, 'A split with a single child is redundant.');
      }
      const sizes = node.sizes;
      if (sizes !== undefined) {
        if (
          !Array.isArray(sizes) ||
          sizes.length !== children.length ||
          !sizes.every((v: unknown) => typeof v === 'number' && Number.isFinite(v))
        ) {
          ctx.report(
            'sizes-mismatch',
            `${path}.sizes`,
            `sizes must be an array of ${children.length} finite numbers, one per child.`,
          );
        } else if (sizes.some((v: number) => v <= 0)) {
          ctx.report('sizes-not-positive', `${path}.sizes`, 'Every size must be greater than 0.');
        }
      }
    }
  }

  const panes = node.panes;
  if (panes !== undefined) {
    if (!Array.isArray(panes)) {
      ctx.report('invalid-panes', `${path}.panes`, 'panes must be an array.');
      return;
    }
    const paneIds = new Set<string>();
    panes.forEach((pane: unknown, index) => {
      const at = `${path}.panes[${index}]`;
      if (!isRecord(pane)) {
        ctx.report('missing-pane-id', at, 'A pane must be an object with a string id.');
        return;
      }
      const id = pane.id;
      if (typeof id !== 'string' || id === '') {
        ctx.report('missing-pane-id', `${at}.id`, 'A pane needs a non-empty string id.');
      } else {
        if (ctx.ids.has(id)) {
          ctx.report('duplicate-id', `${at}.id`, `Duplicate id "${id}".`);
        } else {
          ctx.ids.add(id);
        }
        paneIds.add(id);
      }
      if (pane.kind !== 'document' && pane.kind !== 'tool') {
        ctx.report('invalid-pane-kind', `${at}.kind`, 'kind must be "document" or "tool".');
      }
    });
    const active = node.activePaneId;
    if (
      active !== undefined &&
      active !== null &&
      (typeof active !== 'string' || !paneIds.has(active))
    ) {
      ctx.report(
        'invalid-active-pane',
        `${path}.activePaneId`,
        'activePaneId must be null or the id of a pane in this group.',
      );
    }
  }
}

function checkSnapshot(ctx: Context, snapshot: unknown): void {
  if (!isRecord(snapshot)) {
    ctx.report('invalid-type', '', 'A layout snapshot must be an object.');
    return;
  }
  const version = snapshot.schemaVersion;
  if (version !== undefined) {
    if (!isSchemaVersion(version)) {
      ctx.report('invalid-schema-version', 'schemaVersion', 'schemaVersion must be a positive integer.');
    } else if (version > SCHEMA_VERSION) {
      ctx.report(
        'future-schema-version',
        'schemaVersion',
        `schemaVersion ${version} is newer than the supported version ${SCHEMA_VERSION}.`,
      );
    }
  }
  const root = snapshot.root;
  if (!isRecord(root)) {
    ctx.report('missing-root', 'root', 'A layout needs a root node object.');
    return;
  }
  visitNode(ctx, root, 'root', 0, new Set<object>([snapshot]));
}

/** Validates a snapshot against the schema and structural invariants. */
export function validateLayout(
  snapshot: unknown,
  options: ValidationOptions = {},
): ValidationReport {
  const mode = options.validationMode ?? 'lenient';
  const max =
    typeof options.maxIssues === 'number' && options.maxIssues >= 0
      ? options.maxIssues
      : DEFAULT_MAX_ISSUES;
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  let truncated = false;
  let sawError = false;
  let unsafe = false;

  const push = (issue: ValidationIssue): void => {
    if (issue.severity === 'error') sawError = true;
    if (errors.length + warnings.length >= max) {
      truncated = true;
      return;
    }
    (issue.severity === 'error' ? errors : warnings).push(issue);
  };

  const report = (code: ValidationIssueCode, path: string, message: string): void => {
    if (UNSAFE.has(code)) unsafe = true;
    const severity: ValidationSeverity =
      code === 'single-child-split'
        ? 'warning'
        : REPAIRABLE.has(code) && mode !== 'strict'
          ? 'warning'
          : 'error';
    push({ code, path, message, severity });
  };

  try {
    checkSnapshot({ report, ids: new Set<string>(), documentAreas: 0 }, snapshot);
  } catch (error) {
    report('internal-error', '', `Validation failed unexpectedly: ${describe(error)}`);
  }

  (options.customValidators ?? []).forEach((validator, index) => {
    if (unsafe) return;
    try {
      const issues: unknown = validator(snapshot);
      if (issues === undefined) return;
      if (!Array.isArray(issues)) {
        throw new TypeError('A custom validator must return an array of issues or undefined.');
      }
      for (const issue of issues as unknown[]) {
        if (
          !isRecord(issue) ||
          typeof issue.code !== 'string' ||
          typeof issue.path !== 'string' ||
          typeof issue.message !== 'string'
        ) {
          throw new TypeError('A custom issue needs string code, path and message.');
        }
        push({
          code: issue.code,
          path: issue.path,
          message: issue.message,
          severity: issue.severity === 'warning' ? 'warning' : 'error',
        });
      }
    } catch (error) {
      push({
        code: 'custom-validator-failed',
        path: '',
        message: `Custom validator #${index} failed: ${describe(error)}`,
        severity: 'error',
      });
    }
  });

  return { valid: !sawError, errors, warnings, truncated };
}