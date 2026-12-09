import type { DataTransaction } from './data-source.js';

export type GridDangerousKeyMode = 'reject' | 'rename';

export interface GridImportOptions {
  /** Default 100000. */
  readonly maxRows?: number;
  /** UTF-8 bytes for strings; an estimate for already parsed values. Default 10485760. */
  readonly maxBytes?: number;
  /** Deepest nesting of objects and arrays inside a row. Default 8. */
  readonly maxDepth?: number;
  /** Default 'reject'. */
  readonly dangerousKeys?: GridDangerousKeyMode;
  /** Prefix for renamed keys. Default 'safe_'. */
  readonly renamePrefix?: string;
  readonly onImportRejected?: (event: GridImportRejection) => void;
}

export type GridImportRejectionCode =
  | 'invalid-json'
  | 'not-array'
  | 'not-object'
  | 'too-many-rows'
  | 'too-large'
  | 'too-deep'
  | 'dangerous-key'
  | 'circular';

export interface GridImportRejection {
  readonly code: GridImportRejectionCode;
  /** Plain text for an aria-live announcement. */
  readonly message: string;
  /** Offending key for 'dangerous-key'. */
  readonly key?: string;
}

export type GridImportResult<TRow extends object = Record<string, unknown>> =
  | {
      readonly ok: true;
      readonly rows: TRow[];
      /** Original key to stored key, for every renamed key. */
      readonly renamed: readonly {
        readonly from: string;
        readonly to: string;
      }[];
    }
  | ({ readonly ok: false } & GridImportRejection);

const messages: Record<GridImportRejectionCode, string> = {
  'invalid-json': 'Import rejected: the data is not valid JSON.',
  'not-array': 'Import rejected: expected a list of rows.',
  'not-object': 'Import rejected: every row must be an object.',
  'too-many-rows': 'Import rejected: too many rows.',
  'too-large': 'Import rejected: the data is too large.',
  'too-deep': 'Import rejected: the data is nested too deeply.',
  'dangerous-key': 'Import rejected: a row contains a reserved key.',
  circular: 'Import rejected: the data refers to itself.',
};

const dangerous = new Set(['__proto__', 'constructor', 'prototype']);
// zero-width and bidi format characters used to disguise names
const invisible = /[­͏؜ᅟᅠ឴឵᠋-᠏​-‏‪-‮⁠-⁯︀-️﻿]/gu;

/** True for the reserved names, including NFKC look-alikes and names hidden by invisible characters. */
export function isDangerousGridKey(key: string): boolean {
  if (dangerous.has(key)) return true;
  const folded = key.normalize('NFKC').replace(invisible, '');
  return dangerous.has(folded);
}

function reject(
  options: GridImportOptions,
  code: GridImportRejectionCode,
  key?: string,
): { readonly ok: false } & GridImportRejection {
  const event: GridImportRejection = {
    code,
    message: messages[code],
    ...(key !== undefined && { key }),
  };
  options.onImportRejected?.(event);
  return { ok: false, ...event };
}

/**
 * Validates and copies untrusted rows. Copies use own data properties only, so
 * `__proto__` is stored as a plain key and never reaches Object.prototype.
 * Walks iteratively, so deep input cannot overflow the stack.
 */
export function sanitizeGridImport<
  TRow extends object = Record<string, unknown>,
>(input: unknown, options: GridImportOptions = {}): GridImportResult<TRow> {
  const maxRows = options.maxRows ?? 100000;
  const maxBytes = options.maxBytes ?? 10485760;
  const maxDepth = options.maxDepth ?? 8;
  const mode = options.dangerousKeys ?? 'reject';
  const prefix = options.renamePrefix ?? 'safe_';
  let data = input;
  if (typeof input === 'string') {
    if (new TextEncoder().encode(input).length > maxBytes)
      return reject(options, 'too-large');
    try {
      data = JSON.parse(input);
    } catch {
      return reject(options, 'invalid-json');
    }
  }
  if (!Array.isArray(data)) return reject(options, 'not-array');
  if (data.length > maxRows) return reject(options, 'too-many-rows');
  const renamed: { from: string; to: string }[] = [];
  let bytes = 0;
  const rows: TRow[] = [];

  const name = (key: string): string | undefined => {
    if (!isDangerousGridKey(key)) return key;
    if (mode === 'reject') return undefined;
    let next = prefix + key;
    while (isDangerousGridKey(next)) next = prefix + next;
    renamed.push({ from: key, to: next });
    return next;
  };

  interface Frame {
    source: object;
    target: object;
    depth: number;
  }
  const list: unknown[] = data;
  for (const item of list) {
    if (item === null || typeof item !== 'object' || Array.isArray(item))
      return reject(options, 'not-object');
    const root: Record<string, unknown> = {};
    const ancestors = new Set<object>();
    const pending: {
      frame: Frame;
      entries: [string, unknown][];
      index: number;
    }[] = [];
    const open = (frame: Frame) => {
      if (frame.depth > maxDepth) return 'too-deep' as const;
      if (ancestors.has(frame.source)) return 'circular' as const;
      ancestors.add(frame.source);
      pending.push({
        frame,
        entries: Object.entries(frame.source),
        index: 0,
      });
      return undefined;
    };
    const first: GridImportRejectionCode | undefined = open({
      source: item,
      target: root,
      depth: 0,
    });
    if (first) return reject(options, first);
    while (pending.length) {
      const top = pending[pending.length - 1] as (typeof pending)[number];
      if (top.index >= top.entries.length) {
        ancestors.delete(top.frame.source);
        pending.pop();
        continue;
      }
      const [rawKey, value] = top.entries[top.index++] as [string, unknown];
      const key = name(rawKey);
      if (key === undefined) return reject(options, 'dangerous-key', rawKey);
      bytes += rawKey.length * 2;
      if (typeof value === 'string') bytes += value.length * 2;
      else bytes += 8;
      if (bytes > maxBytes) return reject(options, 'too-large');
      if (
        value !== null &&
        typeof value === 'object' &&
        !(value instanceof Date)
      ) {
        const child: object = Array.isArray(value) ? [] : {};
        Object.defineProperty(top.frame.target, key, {
          value: child,
          enumerable: true,
          writable: true,
          configurable: true,
        });
        const problem = open({
          source: value,
          target: child,
          depth: top.frame.depth + 1,
        });
        if (problem) return reject(options, problem);
      } else
        Object.defineProperty(top.frame.target, key, {
          value,
          enumerable: true,
          writable: true,
          configurable: true,
        });
    }
    rows.push(root as TRow);
  }
  return { ok: true, rows, renamed };
}

/** Sanitizes the rows of an add/update transaction. IDs to remove are kept as strings. */
export function sanitizeGridTransaction<TRow extends object>(
  transaction: DataTransaction<TRow>,
  options: GridImportOptions = {},
):
  | { readonly ok: true; readonly transaction: DataTransaction<TRow> }
  | ({ readonly ok: false } & GridImportRejection) {
  const add = sanitizeGridImport<TRow>(transaction.add ?? [], options);
  if (!add.ok) return add;
  const update = sanitizeGridImport<TRow>(transaction.update ?? [], options);
  if (!update.ok) return update;
  return {
    ok: true,
    transaction: {
      ...(transaction.add && { add: add.rows }),
      ...(transaction.update && { update: update.rows }),
      ...(transaction.remove && { remove: [...transaction.remove] }),
    },
  };
}
